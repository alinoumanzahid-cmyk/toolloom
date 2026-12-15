import { encodeGif, type GifFrame } from './gif';
import { MAX_VIDEO_BYTES, VideoError, type Handle, type Progress } from './convert';

export type GifSettings = { width: number; fps: number; seconds: number; start: number; loop: boolean };
export const GIF_LIMITS = { maxSeconds: 30, widths: [240, 320, 480, 640], fps: [5, 10, 15] };

/** The times (in seconds) at which pictures are taken. */
export function frameTimes(start: number, seconds: number, fps: number): number[] {
  const n = Math.max(1, Math.floor(seconds * fps));
  return Array.from({ length: n }, (_, i) => Math.round((start + i / fps) * 1000) / 1000);
}

/** Picture size for a GIF: never wider than `width`, never bigger than the video, same shape as the video. */
export function gifSize(videoW: number, videoH: number, width: number): { w: number; h: number } {
  const w = Math.max(1, Math.min(width, videoW));
  return { w, h: Math.max(1, Math.round((videoH * w) / videoW)) };
}

export async function videoToGif(file: File, s: GifSettings, onProgress: Progress, handle: Handle = { cancel: () => undefined }): Promise<{ blob: Blob; frames: number; width: number; height: number }> {
  if (file.size > MAX_VIDEO_BYTES) throw new VideoError(`This file is larger than ${MAX_VIDEO_BYTES / 1024 / 1024} MB. Try a smaller file.`);
  const mb = await import('mediabunny');
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  let cancelled = false;
  handle.cancel = () => { cancelled = true; };
  try {
    const track = await input.getPrimaryVideoTrack().catch(() => { throw new VideoError('This file could not be read. Its format or codec may not be supported by your browser.'); });
    if (!track) throw new VideoError('No video was found in this file.');
    if (!(await track.canDecode())) throw new VideoError('Your browser cannot decode this video\'s picture format.');
    const duration = await input.computeDuration();
    if (s.start >= duration) throw new VideoError(`The start time is after the end of the video (${duration.toFixed(1)} seconds).`);
    const seconds = Math.min(s.seconds, duration - s.start, GIF_LIMITS.maxSeconds);
    const { w, h } = gifSize(track.displayWidth, track.displayHeight, s.width);
    const times = frameTimes(s.start, seconds, s.fps);
    const sink = new mb.CanvasSink(track, { width: w, height: h, fit: 'fill' });
    const work = document.createElement('canvas');
    work.width = w; work.height = h;
    const ctx = work.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new VideoError('Your browser could not make a drawing surface.');
    const frames: GifFrame[] = [];
    let i = 0;
    for await (const wrapped of sink.canvasesAtTimestamps(times)) {
      if (cancelled) throw new VideoError('Cancelled.');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); // transparent areas become white
      if (wrapped) ctx.drawImage(wrapped.canvas as CanvasImageSource, 0, 0, w, h);
      else if (frames.length) { frames.push(frames[frames.length - 1]); onProgress(++i / times.length * 0.9); continue; }
      frames.push({ width: w, height: h, data: ctx.getImageData(0, 0, w, h).data });
      onProgress(++i / times.length * 0.9);
      if (i % 4 === 0) await new Promise((r) => setTimeout(r));
    }
    if (frames.length === 0) throw new VideoError('No pictures could be read from this video.');
    await new Promise((r) => setTimeout(r));
    const bytes = encodeGif(frames, { delayMs: 1000 / s.fps, loop: s.loop });
    onProgress(1);
    return { blob: new Blob([bytes as BlobPart], { type: 'image/gif' }), frames: frames.length, width: w, height: h };
  } catch (e) {
    if (e instanceof VideoError) throw e;
    throw new VideoError(e instanceof Error && e.message ? e.message : 'The GIF could not be made.');
  } finally {
    input.dispose?.();
  }
}
