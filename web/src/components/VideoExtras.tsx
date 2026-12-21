'use client';

import { useState } from 'react';
import { convertWithFfmpeg, FFMPEG_MAX_BYTES, type FfmpegOptions } from '@/lib/video/ffmpeg';
import { outputName } from '@/lib/video/names';
import { mb, Status, useJob } from './VideoTools';
import { VideoDropzone } from './video/VideoDropzone';

const VIDEO_EXTS = ['.mp4', '.mov', '.mkv', '.webm', '.avi', '.wmv', '.flv', '.mpeg', '.mpg', '.3gp', '.mts', '.m4v'];
const VIDEO_ACCEPT = VIDEO_EXTS.join(',') + ',video/*';

export function AudioExtractor() {
  const j = useJob(FFMPEG_MAX_BYTES);
  const [kbps, setKbps] = useState(192);
  return (
    <section className="tool-box" aria-label="MP4 to MP3 converter">
      <VideoDropzone onFiles={(f) => j.pick(f, VIDEO_EXTS)} loading={false} kind="video" accept={VIDEO_ACCEPT} limitMb={300} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <label className="field"><span>MP3 quality</span>
            <select value={kbps} onChange={(e) => setKbps(Number(e.target.value))}>
              <option value={128}>Standard, 128 kbps (smallest)</option>
              <option value={192}>Good, 192 kbps</option>
              <option value={256}>High, 256 kbps</option>
              <option value={320}>Best, 320 kbps (largest)</option>
            </select>
          </label>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy} onClick={() => j.run(async (p, h, ph) => {
              const r = await convertWithFfmpeg(j.file!, 'mp3', p, ph, h, false, { audioKbps: kbps });
              return { blob: r.blob, name: outputName(j.file!.name, 'mp3'), warnings: r.warnings };
            })}>Extract MP3</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>Clear</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>Your video stays on your device. This tool downloads about 30 MB the first time. It uses FFmpeg (see Open source).</small></p>
    </section>
  );
}

const LEVELS: { id: string; label: string; opts: FfmpegOptions }[] = [
  { id: 'light', label: 'Light: good quality, a little smaller', opts: { compress: true, crf: 26, maxHeight: 1080 } },
  { id: 'balanced', label: 'Balanced: much smaller, still looks good', opts: { compress: true, crf: 28, maxHeight: 720 } },
  { id: 'strong', label: 'Strong: smallest file, lower quality', opts: { compress: true, crf: 32, maxHeight: 480 } },
];

export function VideoCompressor() {
  const j = useJob(FFMPEG_MAX_BYTES);
  const [level, setLevel] = useState('balanced');
  const chosen = LEVELS.find((l) => l.id === level)!;
  return (
    <section className="tool-box" aria-label="Video compressor">
      <VideoDropzone onFiles={(f) => j.pick(f, VIDEO_EXTS)} loading={false} kind="video" accept={VIDEO_ACCEPT} limitMb={300} />
      {j.file && (
        <>
          <p data-testid="video-file"><strong>{j.file.name}</strong> ({mb(j.file.size)})</p>
          <fieldset className="checks">
            <legend>How much to shrink it</legend>
            {LEVELS.map((l) => <label key={l.id} className="check"><input type="radio" name="vc-level" checked={level === l.id} onChange={() => setLevel(l.id)} /> {l.label}</label>)}
          </fieldset>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={j.busy} onClick={() => j.run(async (p, h, ph) => {
              const r = await convertWithFfmpeg(j.file!, 'mp4', p, ph, h, false, chosen.opts);
              const name = outputName(j.file!.name, 'mp4').replace(/\.mp4$/i, '-compressed.mp4');
              const saved = j.file!.size > 0 ? Math.round((1 - r.blob.size / j.file!.size) * 100) : 0;
              return { blob: r.blob, name, warnings: r.warnings, note: saved > 0 ? `That is ${saved}% smaller.` : 'The result is not smaller than the original, so keep the original if you prefer.' };
            })}>Compress video</button>
            <button type="button" className="btn btn-quiet" disabled={j.busy} onClick={() => { j.setFile(null); j.setDone(null); j.setError(''); }}>Clear</button>
          </div>
        </>
      )}
      <Status j={j} />
      <p className="muted"><small>Your video stays on your device. Compressing is slow, so long videos can take many minutes. The first time, this tool downloads about 30 MB. It uses FFmpeg (see Open source).</small></p>
    </section>
  );
}
