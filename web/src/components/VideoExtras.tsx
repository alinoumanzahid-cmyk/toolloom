'use client';

import { useState } from 'react';
import { convertWithFfmpeg, FFMPEG_MAX_BYTES, type FfmpegOptions } from '@/lib/video/ffmpeg';
import { outputName } from '@/lib/video/names';
import { mb, Status, useJob } from './VideoTools';
import { useScreen } from '@/i18n/Screen';
import { VideoDropzone } from './video/VideoDropzone';

const VIDEO_EXTS = ['.mp4', '.mov', '.mkv', '.webm', '.avi', '.wmv', '.flv', '.mpeg', '.mpg', '.3gp', '.mts', '.m4v'];
const VIDEO_ACCEPT = VIDEO_EXTS.join(',') + ',video/*';

export function AudioExtractor() {
  const { s } = useScreen();
  const j = useJob(FFMPEG_MAX_BYTES);
  const [kbps, setKbps] = useState(192);
  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <VideoDropzone onFiles={(f) => j.pick(f, VIDEO_EXTS)} loading={false} kind="video" accept={VIDEO_ACCEPT} limitMb={300} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <label className="field"><span>{s('quality')}</span>
            <select value={kbps} onChange={(e) => setKbps(Number(e.target.value))}>
              <option value={128}>{s('q128')}</option>
              <option value={192}>{s('q192')}</option>
              <option value={256}>{s('q256')}</option>
              <option value={320}>{s('q320')}</option>
            </select>
          </label>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy} onClick={() => j.run(async (p, h, ph) => {
              const r = await convertWithFfmpeg(j.file!, 'mp3', p, ph, h, false, { audioKbps: kbps });
              return { blob: r.blob, name: outputName(j.file!.name, 'mp3'), warnings: r.warnings };
            })}>{s('extract')}</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>{s('common.clear')}</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>{s('privacy')}</small></p>
    </section>
  );
}

const LEVELS: { id: string; opts: FfmpegOptions }[] = [
  { id: 'light', opts: { compress: true, crf: 26, maxHeight: 1080 } },
  { id: 'balanced', opts: { compress: true, crf: 28, maxHeight: 720 } },
  { id: 'strong', opts: { compress: true, crf: 32, maxHeight: 480 } },
];

// s('level.light') s('level.balanced') s('level.strong')
export function VideoCompressor() {
  const { s } = useScreen();
  const j = useJob(FFMPEG_MAX_BYTES);
  const [level, setLevel] = useState('balanced');
  const chosen = LEVELS.find((l) => l.id === level)!;
  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <VideoDropzone onFiles={(f) => j.pick(f, VIDEO_EXTS)} loading={false} kind="video" accept={VIDEO_ACCEPT} limitMb={300} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <fieldset className="checks">
            <legend>{s('shrink')}</legend>
            {LEVELS.map((l) => <label key={l.id} className="check"><input type="radio" name="vc-level" checked={level === l.id} onChange={() => setLevel(l.id)} /> {s(`level.${l.id}`)}</label>)}
          </fieldset>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy} onClick={() => j.run(async (p, h, ph) => {
              const r = await convertWithFfmpeg(j.file!, 'mp4', p, ph, h, false, chosen.opts);
              const name = outputName(j.file!.name, 'mp4').replace(/\.mp4$/i, '-compressed.mp4');
              const saved = j.file!.size > 0 ? Math.round((1 - r.blob.size / j.file!.size) * 100) : 0;
              return { blob: r.blob, name, warnings: r.warnings, note: saved > 0 ? s('smaller', { saved }) : s('notSmaller') };
            })}>{s('compress')}</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>{s('common.clear')}</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>{s('privacy')}</small></p>
    </section>
  );
}
