'use client';

import { useRef, useState } from 'react';
import { download } from '@/lib/image/codec';
import { convertVideo, MAX_VIDEO_BYTES, VideoError, type Handle, type VideoTarget } from '@/lib/video/convert';
import { convertWithFfmpeg, FFMPEG_MAX_BYTES, type FfmpegTarget } from '@/lib/video/ffmpeg';
import { hasExtension, outputName } from '@/lib/video/names';
import { GIF_LIMITS, videoToGif } from '@/lib/video/to-gif';
import { VideoDropzone } from './video/VideoDropzone';

export const mb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

type Props = { kind: string; accept: string; exts: string[] };

export function useJob(maxBytes = MAX_VIDEO_BYTES) {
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
    if (!hasExtension(f.name, exts)) { setFile(null); setError(`Please choose a ${exts.join(' or ')} file.`); return; }
    if (f.size > maxBytes) { setFile(null); setError(`This file is larger than ${Math.round(maxBytes / 1024 / 1024)} MB. Try a smaller file.`); return; }
    setFile(f);
  };
  const run = async (task: (onProgress: (p: number) => void, h: Handle, onPhase: (t: string) => void) => Promise<{ blob: Blob; name: string; note?: string; warnings?: string[] }>) => {
    setBusy(true); setError(''); setDone(null); setProgress(0); setPhase('');
    try {
      const r = await task(setProgress, handle.current, setPhase);
      download(r.blob, r.name);
      setDone({ name: r.name, size: r.blob.size, note: r.note, warnings: r.warnings ?? [] });
    } catch (e) {
      setError(e instanceof VideoError ? e.message : 'The video could not be converted.');
    } finally { setBusy(false); setPhase(''); }
  };
  return { file, setFile, busy, progress, phase, error, done, pick, run, cancel: () => handle.current.cancel(), setDone, setError };
}

export function Status({ j }: { j: ReturnType<typeof useJob> }) {
  return (
    <>
      {j.busy && (
        <div role="status" aria-live="polite">
          <progress max={1} value={j.progress} aria-label="Progress" />
          <p>{j.phase || 'Working…'} {j.progress > 0 ? `${Math.round(j.progress * 100)}%` : ''}</p>
          <div className="actions"><button type="button" className="btn" onClick={j.cancel}>Cancel</button></div>
        </div>
      )}
      {j.error && <p className="error" role="status">{j.error}</p>}
      {j.done && (
        <div role="status" aria-live="polite" data-testid="video-done">
          <p className="ok">Done. <strong>{j.done.name}</strong> ({mb(j.done.size)}) was saved to your downloads.{j.done.note ? ` ${j.done.note}` : ''}</p>
          {j.done.warnings.map((w) => <p key={w} className="muted">{w}</p>)}
        </div>
      )}
    </>
  );
}

export function VideoConverter({ kind, accept, exts, to, engine }: Props & { to: VideoTarget | FfmpegTarget; engine?: 'ffmpeg' }) {
  const ff = engine === 'ffmpeg';
  const j = useJob(ff ? FFMPEG_MAX_BYTES : MAX_VIDEO_BYTES);
  return (
    <section className="tool-box" aria-label={`${kind} to ${to.toUpperCase()} converter`}>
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
            })}>Convert to {to.toUpperCase()}</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>Clear</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>Your video stays on your device. {ff ? 'This converter is slower and downloads about 30 MB the first time. It uses FFmpeg (see Open source).' : 'Large videos can take a while and use a lot of memory, so keep this tab open.'}</small></p>
    </section>
  );
}

export function VideoGifMaker({ kind, accept, exts }: Props) {
  const j = useJob();
  const [width, setWidth] = useState(480);
  const [fps, setFps] = useState(10);
  const [seconds, setSeconds] = useState('10');
  const [start, setStart] = useState('0');
  const [loop, setLoop] = useState(true);
  const secs = Number(seconds), st = Number(start);
  let problem = '';
  if (!(secs > 0) || secs > GIF_LIMITS.maxSeconds) problem = `Length must be more than 0 and at most ${GIF_LIMITS.maxSeconds} seconds.`;
  else if (!(st >= 0)) problem = 'The start time must be 0 or more.';
  return (
    <section className="tool-box" aria-label={`${kind} to GIF converter`}>
      <VideoDropzone onFiles={(f) => j.pick(f, exts)} loading={false} kind={kind} accept={accept} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <div className="controls">
            <label className="field"><span>Start at (seconds)</span><input type="number" min={0} step="any" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="field"><span>Length (seconds, up to {GIF_LIMITS.maxSeconds})</span><input type="number" min={1} max={GIF_LIMITS.maxSeconds} step="any" value={seconds} onChange={(e) => setSeconds(e.target.value)} /></label>
            <label className="field"><span>Width</span>
              <select value={width} onChange={(e) => setWidth(Number(e.target.value))}>{GIF_LIMITS.widths.map((w) => <option key={w} value={w}>{w} pixels</option>)}</select></label>
            <label className="field"><span>Frames per second</span>
              <select value={fps} onChange={(e) => setFps(Number(e.target.value))}>{GIF_LIMITS.fps.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
          </div>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Repeat forever</label>
          {problem && <p className="error" role="status">{problem}</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy || Boolean(problem)} onClick={() => j.run(async (p, h) => {
              const r = await videoToGif(j.file!, { width, fps, seconds: secs, start: st, loop }, p, h);
              return { blob: r.blob, name: outputName(j.file!.name, 'gif'), note: `${r.frames} frames, ${r.width}×${r.height}.` };
            })}>Make GIF</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>Clear</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>GIFs get big quickly. A smaller width, fewer frames per second and a shorter length make a smaller file.</small></p>
    </section>
  );
}
