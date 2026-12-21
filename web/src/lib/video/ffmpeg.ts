import type { FFmpeg as FFmpegClass } from '@ffmpeg/ffmpeg';
import { VideoError, type Handle, type Progress } from './convert';

export type FfmpegTarget = 'mp4' | 'avi' | 'mp3';

/** Extra choices for the audio and compression tools. */
export type FfmpegOptions = { crf?: number; maxHeight?: number; audioKbps?: number; compress?: boolean };
/** FFmpeg keeps the input and the result in the browser's memory, so the limit is lower than for the other converters. */
export const FFMPEG_MAX_BYTES = 300 * 1024 * 1024;

/** The FFmpeg command line for a conversion. `input` is the name the file is given inside FFmpeg. */
export function ffmpegArgs(target: FfmpegTarget, input: string, deinterlace = false, o: FfmpegOptions = {}): string[] {
  if (target === 'mp3') return ['-i', input, '-vn', '-map', '0:a:0', '-c:a', 'libmp3lame', '-b:a', `${o.audioKbps ?? 192}k`, 'out.mp3'];
  if (target === 'mp4' && o.compress) {
    // Smaller file: a higher CRF number means more compression. -2 keeps the width even.
    const h = o.maxHeight ?? 720;
    return ['-i', input, '-map', '0:v:0', '-map', '0:a:0?', '-vf', `scale=-2:'min(ih,${h})'`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(o.crf ?? 28), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', 'out.mp4'];
  }
  const base = ['-i', input, '-map', '0:v:0', '-map', '0:a:0?'];
  if (target === 'mp4') {
    // H.264 video and AAC sound play almost everywhere. Sizes must be even for H.264.
    const vf = `${deinterlace ? 'yadif=deint=interlaced,' : ''}scale=trunc(iw/2)*2:trunc(ih/2)*2`;
    return [...base, '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out.mp4'];
  }
  // A classic AVI: MPEG-4 (Xvid style) video and MP3 sound.
  return [...base, '-c:v', 'mpeg4', '-vtag', 'XVID', '-q:v', '4', '-pix_fmt', 'yuv420p', '-c:a', 'libmp3lame', '-b:a', '128k', 'out.avi'];
}

export function inputName(fileName: string): string {
  const m = /\.([A-Za-z0-9]{1,5})$/.exec(fileName);
  return `input.${m ? m[1].toLowerCase() : 'bin'}`;
}

const MIME: Record<FfmpegTarget, string> = { mp4: 'video/mp4', avi: 'video/x-msvideo', mp3: 'audio/mpeg' };

export type Phase = (text: string) => void;

export async function convertWithFfmpeg(file: File, target: FfmpegTarget, onProgress: Progress, onPhase: Phase, handle: Handle, deinterlace = false, options: FfmpegOptions = {}): Promise<{ blob: Blob; mime: string; warnings: string[] }> {
  if (file.size > FFMPEG_MAX_BYTES) throw new VideoError(`This file is larger than ${FFMPEG_MAX_BYTES / 1024 / 1024} MB. Try a smaller file.`);
  // Loaded from our own site at run time (copied to /ffmpeg by scripts/copy-ffmpeg-assets.mjs), not bundled.
  const url = '/ffmpeg/index.js';
  const { FFmpeg } = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url)) as { FFmpeg: typeof FFmpegClass };
  const ff = new FFmpeg();
  let cancelled = false;
  handle.cancel = () => { cancelled = true; ff.terminate(); };
  const tail: string[] = [];
  ff.on('log', ({ message }) => { tail.push(message); if (tail.length > 12) tail.shift(); });
  ff.on('progress', ({ progress }) => { if (Number.isFinite(progress)) onProgress(Math.max(0, Math.min(0.99, progress))); });
  try {
    onPhase('Loading the converter (about 30 MB the first time, then saved by your browser)…');
    await ff.load({ coreURL: '/ffmpeg/ffmpeg-core.js', wasmURL: '/ffmpeg/ffmpeg-core.wasm' });
    onPhase('Converting. This can take a while for long videos. Keep this tab open.');
    const name = inputName(file.name);
    await ff.writeFile(name, new Uint8Array(await file.arrayBuffer()));
    const code = await ff.exec(ffmpegArgs(target, name, deinterlace, options));
    if (code !== 0) {
      const text = tail.join(' ');
      if (/Invalid data found|moov atom not found|could not find codec|Unsupported|not supported/i.test(text)) throw new VideoError('This file could not be read. It may be damaged or use an unusual format.');
      if (target === 'mp3' && /does not contain any stream|Stream map|matches no streams/i.test(text)) throw new VideoError('This video has no sound to extract.');
      throw new VideoError('The conversion failed. The file may be damaged or use an unusual format.');
    }
    const data = (await ff.readFile(`out.${target}`)) as Uint8Array;
    if (!data.length) throw new VideoError('The conversion did not produce a file.');
    onProgress(1);
    return { blob: new Blob([data as BlobPart], { type: MIME[target] }), mime: MIME[target], warnings: [] };
  } catch (e) {
    if (cancelled) throw new VideoError('Cancelled.');
    if (e instanceof VideoError) throw e;
    const m = e instanceof Error ? e.message : String(e);
    if (/memory|allocation|out of/i.test(m)) throw new VideoError('The video is too big for your browser\'s memory. Try a smaller file or close other tabs.');
    throw new VideoError('The converter could not run in this browser. Try Chrome, Edge or Firefox on a computer.');
  } finally {
    ff.terminate();
  }
}
