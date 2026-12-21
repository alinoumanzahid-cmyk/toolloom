'use client';

import { useRef, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { download } from '@/lib/image/codec';
import { convertVideo, MAX_VIDEO_BYTES, VideoError, type Handle, type VideoTarget } from '@/lib/video/convert';
import { convertWithFfmpeg, FFMPEG_MAX_BYTES, type FfmpegTarget } from '@/lib/video/ffmpeg';
import { hasExtension, outputName } from '@/lib/video/names';
import { GIF_LIMITS, videoToGif } from '@/lib/video/to-gif';
import { VideoDropzone } from './video/VideoDropzone';

export const mb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

type Props = { kind: string; accept: string; exts: string[] };

// Known English messages from src/lib/video, mapped to keys: s('error.unreadable') s('error.convert')
const KNOWN: Record<string, string> = {
  'This file could not be read. Its format or codec may not be supported by your browser.': 'error.unreadable',
  'The video could not be converted.': 'error.convert',
};

export function useJob(maxBytes = MAX_VIDEO_BYTES) {
  const { s } = useScreen();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('');
  const [done, setDone] = useState<{ name: string; size: number; note?: string; warnings: string[] } | null>(null);
  const handle = useRef<Handle>({ cancel: () => undefined });
  const pick = (files: File[], exts: string[]) => {
    const f = files[0];
    setDone(null); setError('');
    if (!f) return;
    if (!hasExtension(f.name, exts)) { setFile(null); setError(s('error.wrongType', { exts: exts.join(s('error.or')) })); return; }
    if (f.size > maxBytes) { setFile(null); setError(s('error.tooLarge', { max: Math.round(maxBytes / 1024 / 1024) })); return; }
    setFile(f);
  };
  const run = async (task: (onProgress: (p: number) => void, h: Handle, onPhase: (t: string) => void) => Promise<{ blob: Blob; name: string; note?: string; warnings?: string[] }>) => {
    setBusy(true); setError(''); setDone(null); setProgress(0); setPhase('');
    try {
      const r = await task(setProgress, handle.current, setPhase);
      download(r.blob, r.name);
      setDone({ name: r.name, size: r.blob.size, note: r.note, warnings: r.warnings ?? [] });
    } catch (e) {
      setError(e instanceof VideoError ? (KNOWN[e.message] ? s(KNOWN[e.message]) : e.message) : s('error.convert'));
    } finally { setBusy(false); setPhase(''); }
  };
  return { file, setFile, busy, progress, phase, error, done, pick, run, cancel: () => handle.current.cancel(), setDone, setError };
}

export function Status({ j }: { j: ReturnType<typeof useJob> }) {
  const { s } = useScreen();
  const doneParts = j.done ? s('status.done', { name: '\u0001', size: mb(j.done.size) }).split('\u0001') : [];
  return (
    <>
      {j.busy && (
        <div role="status" aria-live="polite">
          <progress max={1} value={j.progress} aria-label={s('status.progress')} />
          <p>{j.phase || s('status.working')} {j.progress > 0 ? `${Math.round(j.progress * 100)}%` : ''}</p>
          <div className="actions"><button type="button" className="btn" onClick={j.cancel}>{s('status.cancel')}</button></div>
        </div>
      )}
      {j.error && <p className="error" role="status">{j.error}</p>}
      {j.done && (
        <div role="status" aria-live="polite" data-testid="video-done">
          <p className="ok">{doneParts[0]}<strong>{j.done.name}</strong>{doneParts[1]}{j.done.note ? ` ${j.done.note}` : ''}</p>
          {j.done.warnings.map((w) => <p key={w} className="muted">{w}</p>)}
        </div>
      )}
    </>
  );
}

export function VideoConverter({ kind, accept, exts, to, engine }: Props & { to: VideoTarget | FfmpegTarget; engine?: 'ffmpeg' }) {
  const { s } = useScreen();
  const ff = engine === 'ffmpeg';
  const j = useJob(ff ? FFMPEG_MAX_BYTES : MAX_VIDEO_BYTES);
  return (
    <section className="tool-box" aria-label={s('converter.label', { kind, to: to.toUpperCase() })}>
      <VideoDropzone onFiles={(f) => j.pick(f, exts)} loading={false} kind={kind} accept={accept} limitMb={ff ? 300 : 800} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy} onClick={() => j.run(async (p, h, ph) => {
              const r = ff
                ? await convertWithFfmpeg(j.file!, to as FfmpegTarget, p, ph, h, kind === 'MPEG')
                : await convertVideo(j.file!, to as VideoTarget, p, h);
              return { blob: r.blob, name: outputName(j.file!.name, to), warnings: r.warnings };
            })}>{s('converter.convert', { to: to.toUpperCase() })}</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>{s('common.clear')}</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>{s('converter.privacy')} {ff ? s('converter.slow') : s('converter.large')}</small></p>
    </section>
  );
}

export function VideoGifMaker({ kind, accept, exts }: Props) {
  const { s } = useScreen();
  const j = useJob();
  const [width, setWidth] = useState(480);
  const [fps, setFps] = useState(10);
  const [seconds, setSeconds] = useState('10');
  const [start, setStart] = useState('0');
  const [loop, setLoop] = useState(true);
  const secs = Number(seconds), st = Number(start);
  let problem = '';
  if (!(secs > 0) || secs > GIF_LIMITS.maxSeconds) problem = s('error.length', { max: GIF_LIMITS.maxSeconds });
  else if (!(st >= 0)) problem = s('error.start');
  return (
    <section className="tool-box" aria-label={s('gif.label', { kind })}>
      <VideoDropzone onFiles={(f) => j.pick(f, exts)} loading={false} kind={kind} accept={accept} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <div className="controls">
            <label className="field"><span>{s('gif.start')}</span><input type="number" min={0} step="any" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="field"><span>{s('gif.length', { max: GIF_LIMITS.maxSeconds })}</span><input type="number" min={1} max={GIF_LIMITS.maxSeconds} step="any" value={seconds} onChange={(e) => setSeconds(e.target.value)} /></label>
            <label className="field"><span>{s('gif.width')}</span>
              <select value={width} onChange={(e) => setWidth(Number(e.target.value))}>{GIF_LIMITS.widths.map((w) => <option key={w} value={w}>{s('gif.pixels', { n: w })}</option>)}</select></label>
            <label className="field"><span>{s('gif.fps')}</span>
              <select value={fps} onChange={(e) => setFps(Number(e.target.value))}>{GIF_LIMITS.fps.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
          </div>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> {s('gif.loop')}</label>
          {problem && <p className="error" role="status">{problem}</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy || Boolean(problem)} onClick={() => j.run(async (p, h) => {
              const r = await videoToGif(j.file!, { width, fps, seconds: secs, start: st, loop }, p, h);
              return { blob: r.blob, name: outputName(j.file!.name, 'gif'), note: s('gif.note', { frames: r.frames, width: r.width, height: r.height }) };
            })}>{s('gif.make')}</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>{s('common.clear')}</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>{s('gif.tip')}</small></p>
    </section>
  );
}
