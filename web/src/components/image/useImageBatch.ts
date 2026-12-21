'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { checkFile } from '@/lib/image/validate';
import { decodeImage, download, type Decoded } from '@/lib/image/codec';
import { buildZip } from '@/lib/zip';

export type ProcessResult = {
  blob: Blob;
  mime: string;
  name: string;
  width: number;
  height: number;
  note?: string;
};

export type Item = {
  id: string;
  file: File;
  originalUrl: string;
  width: number;
  height: number;
  status: 'processing' | 'done' | 'error';
  key: string;
  result?: ProcessResult & { url: string };
  error?: string;
};

export const MAX_ITEMS = 50;
let counter = 0;

/**
 * Shared state for the image tools: adds files, decodes them on the device and re-runs
 * the tool's `process` function whenever the settings change.
 */
export function useImageBatch<S>(
  settings: S,
  process: (decoded: Decoded, file: File, settings: S) => Promise<ProcessResult>,
  options: { allowed?: { types: string[]; label: string }; decode?: (file: File) => Promise<Decoded>; check?: (file: File) => string | null } = {},
) {
  const { allowed, decode = decodeImage, check = null } = options;
  const { s } = useScreen();
  const sRef = useRef(s);
  const [items, setItems] = useState<Item[]>([]);
  const [messages, setMessages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const decoded = useRef(new Map<string, Decoded>());
  const itemsRef = useRef<Item[]>([]);
  const settingsRef = useRef(settings);
  const processRef = useRef(process);
  const run = useRef(0);
  const allowedRef = useRef(allowed);
  const decodeRef = useRef(decode);
  const checkRef = useRef(check);
  const key = JSON.stringify(settings);
  const ids = items.map((i) => i.id).join(',');

  useEffect(() => {
    itemsRef.current = items;
    settingsRef.current = settings;
    processRef.current = process;
    allowedRef.current = allowed;
    decodeRef.current = decode;
    checkRef.current = check;
    sRef.current = s;
  });

  useEffect(() => {
    const myRun = ++run.current;
    const timer = setTimeout(async () => {
      for (const it of itemsRef.current) {
        if (run.current !== myRun) return;
        if (it.key === key) continue;
        const d = decoded.current.get(it.id);
        if (!d) continue;
        setItems((p) => p.map((x) => (x.id === it.id ? { ...x, status: 'processing' } : x)));
        try {
          const r = await processRef.current(d, it.file, settingsRef.current);
          if (run.current !== myRun) return;
          const oldUrl = itemsRef.current.find((x) => x.id === it.id)?.result?.url;
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          const url = URL.createObjectURL(r.blob);
          setItems((p) =>
            p.map((x) => (x.id === it.id ? { ...x, status: 'done', key, error: undefined, result: { ...r, url } } : x)),
          );
        } catch (e) {
          if (run.current !== myRun) return;
          const error = e instanceof Error ? e.message : sRef.current('common.batch.error');
          setItems((p) => p.map((x) => (x.id === it.id ? { ...x, status: 'error', key, error } : x)));
        }
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [key, ids]);

  useEffect(
    () => () => {
      for (const it of itemsRef.current) {
        URL.revokeObjectURL(it.originalUrl);
        if (it.result) URL.revokeObjectURL(it.result.url);
      }
      decoded.current.forEach((d) => d.bitmap.close());
    },
    [],
  );

  const addFiles = useCallback(async (files: File[]) => {
    const msgs: string[] = [];
    const added: Item[] = [];
    setLoading(true);
    const room = MAX_ITEMS - itemsRef.current.length;
    for (const file of files) {
      const reason = checkRef.current ? checkRef.current(file) : (() => { const c = checkFile(file); return c.ok ? null : c.reason; })();
      if (reason) {
        msgs.push(reason);
        continue;
      }
      const only = allowedRef.current;
      if (only && !only.types.includes(file.type)) {
        msgs.push(sRef.current('common.batch.wrongType', { name: file.name, label: only.label }));
        continue;
      }
      if (added.length >= room) {
        msgs.push(sRef.current('common.batch.tooMany', { max: MAX_ITEMS, name: file.name }));
        continue;
      }
      try {
        const d = await decodeRef.current(file);
        const id = `img-${++counter}`;
        decoded.current.set(id, d);
        added.push({
          id,
          file,
          originalUrl: URL.createObjectURL(file),
          width: d.width,
          height: d.height,
          status: 'processing',
          key: '',
        });
      } catch (e) {
        msgs.push(e instanceof Error ? e.message : sRef.current('common.batch.unreadable', { name: file.name }));
      }
    }
    setMessages(msgs);
    if (added.length) setItems((p) => [...p, ...added]);
    setLoading(false);
  }, []);

  const remove = useCallback((id: string) => {
    const it = itemsRef.current.find((x) => x.id === id);
    if (it) {
      URL.revokeObjectURL(it.originalUrl);
      if (it.result) URL.revokeObjectURL(it.result.url);
    }
    decoded.current.get(id)?.bitmap.close();
    decoded.current.delete(id);
    setItems((p) => p.filter((x) => x.id !== id));
  }, []);

  const clear = useCallback(() => {
    for (const it of itemsRef.current) {
      URL.revokeObjectURL(it.originalUrl);
      if (it.result) URL.revokeObjectURL(it.result.url);
    }
    decoded.current.forEach((d) => d.bitmap.close());
    decoded.current.clear();
    setItems([]);
    setMessages([]);
  }, []);

  const downloadAll = useCallback(async (zipName: string) => {
    const done = itemsRef.current.filter((i) => i.result);
    if (done.length === 0) return;
    if (done.length === 1) {
      download(done[0].result!.blob, done[0].result!.name);
      return;
    }
    const entries = await Promise.all(
      done.map(async (i) => ({ name: i.result!.name, data: new Uint8Array(await i.result!.blob.arrayBuffer()) })),
    );
    const zip = buildZip(entries);
    download(new Blob([zip as BlobPart], { type: 'application/zip' }), zipName);
  }, []);

  return { items, messages, loading, addFiles, remove, clear, downloadAll };
}
