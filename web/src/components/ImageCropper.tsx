'use client';

import { useEffect, useRef, useState } from 'react';
import { decodeImage, download, encodeImage, type Decoded } from '@/lib/image/codec';
import { RATIOS, cropRect } from '@/lib/image/crop';
import { formatBytes, outputName } from '@/lib/image/format';
import { checkFile } from '@/lib/image/validate';
import { useScreen } from '@/i18n/Screen';
import { Dropzone } from './image/Dropzone';

const FORMATS: [string, string][] = [['same', ''], ['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']];
const RATIO_KEYS: Record<string, string> = { original: 'ratio.original', '1:1': 'ratio.square', '16:9': 'ratio.wide', '9:16': 'ratio.story', '3:4': 'ratio.portrait' };
// s('ratio.original') s('ratio.square') s('ratio.wide') s('ratio.story') s('ratio.portrait')

export function ImageCropper() {
  const { s } = useScreen();
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<Decoded | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [ratioId, setRatioId] = useState('1:1');
  const [zoom, setZoom] = useState(100);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [format, setFormat] = useState('same');
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const bitmapRef = useRef<ImageBitmap | null>(null);

  useEffect(() => () => bitmapRef.current?.close(), []);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const check = checkFile(f);
    if (!check.ok) { setMessage(check.reason); return; }
    setLoading(true);
    try {
      const d = await decodeImage(f);
      bitmapRef.current?.close();
      bitmapRef.current = d.bitmap;
      setImg(d);
      setFile(f);
      setMessage(files.length > 1 ? s('message.onlyFirst') : '');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('message.unreadable'));
    } finally {
      setLoading(false);
    }
  };

  const ratio = RATIOS.find((r) => r.id === ratioId)!.ratio;
  const rect = img ? cropRect(img.width, img.height, ratio, zoom / 100, posX / 100, posY / 100) : null;

  useEffect(() => {
    const c = canvas.current;
    if (!c || !img || !rect) return;
    const scale = Math.min(1, 720 / img.width);
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img.bitmap, 0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    const x = rect.x * scale, y = rect.y * scale, w = rect.width * scale, h = rect.height * scale;
    ctx.fillRect(0, 0, c.width, y);
    ctx.fillRect(0, y + h, c.width, c.height - y - h);
    ctx.fillRect(0, y, x, h);
    ctx.fillRect(x + w, y, c.width - x - w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  });

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: posX, py: posY };
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d || !img || !rect) return;
    const box = e.currentTarget.getBoundingClientRect();
    const toImage = img.width / box.width;
    const spareX = img.width - rect.width, spareY = img.height - rect.height;
    if (spareX > 0) setPosX(Math.min(100, Math.max(0, d.px + (((e.clientX - d.x) * toImage) / spareX) * 100)));
    if (spareY > 0) setPosY(Math.min(100, Math.max(0, d.py + (((e.clientY - d.y) * toImage) / spareY) * 100)));
  };
  const onUp = () => { drag.current = null; };

  const save = async () => {
    if (!img || !rect || !file) return;
    setBusy(true);
    try {
      const mime = format === 'same' ? file.type : format;
      const part = await createImageBitmap(img.bitmap, rect.x, rect.y, rect.width, rect.height);
      const enc = await encodeImage(part, rect.width, rect.height, mime, 0.92);
      part.close();
      download(enc.blob, outputName(file.name, enc.mime, '-cropped'));
      setMessage(enc.fellBack ? s('message.fellBack') : '');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('message.saveFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label={s('toolLabel')}>
      {!img && <Dropzone onFiles={onFiles} loading={loading} />}
      {message && <p className="error" role="alert">{message}</p>}
      {img && rect && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · {img.width} × {img.height} px · {formatBytes(file.size)}</p>
          <canvas ref={canvas} className="crop-canvas" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} aria-label={s('preview.aria')} data-testid="crop-canvas" />
          <div className="controls">
            <label className="field">
              <span>{s('aspectRatio')}</span>
              <select value={ratioId} onChange={(e) => setRatioId(e.target.value)}>
                {RATIOS.map((r) => <option key={r.id} value={r.id}>{RATIO_KEYS[r.id] ? s(RATIO_KEYS[r.id]) : r.label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>{s('zoomPrefix')}<strong>{zoom}%</strong></span>
              <input type="range" min={10} max={100} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label={s('zoom')} />
            </label>
            <label className="field">
              <span>{s('horizontal')}</span>
              <input type="range" min={0} max={100} value={Math.round(posX)} onChange={(e) => setPosX(Number(e.target.value))} aria-label={s('horizontal')} />
            </label>
            <label className="field">
              <span>{s('vertical')}</span>
              <input type="range" min={0} max={100} value={Math.round(posY)} onChange={(e) => setPosY(Number(e.target.value))} aria-label={s('vertical')} />
            </label>
            <label className="field">
              <span>{s('saveAs')}</span>
              <select value={format} onChange={(e) => setFormat(e.target.value)}>
                {FORMATS.map(([v, l]) => <option key={v} value={v}>{v === 'same' ? s('format.same') : l}</option>)}
              </select>
            </label>
          </div>
          <p role="status" aria-live="polite" data-testid="crop-size">{s('croppedSizePrefix')}<strong>{rect.width} × {rect.height} px</strong></p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy ? s('saving') : s('download')}</button>
            <button type="button" className="btn" onClick={() => { bitmapRef.current?.close(); bitmapRef.current = null; setImg(null); setFile(null); setMessage(''); }}>{s('chooseAnother')}</button>
          </div>
        </>
      )}
    </section>
  );
}
