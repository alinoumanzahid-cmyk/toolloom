export type VideoTarget = 'mp4' | 'mov' | 'webm';
export type ConvertResult = { blob: Blob; mime: string; warnings: string[] };

export const MAX_VIDEO_BYTES = 800 * 1024 * 1024;

const TARGETS: Record<VideoTarget, { mime: string }> = {
  mp4: { mime: 'video/mp4' },
  mov: { mime: 'video/quicktime' },
  webm: { mime: 'video/webm' },
};

export class VideoError extends Error {}

/** The words people see when something cannot be read or written. */
function friendly(e: unknown): VideoError {
  const m = e instanceof Error ? e.message : String(e);
  if (/unsupported|could not|not recognized|format/i.test(m)) return new VideoError('This file could not be read. Its format or codec may not be supported by your browser.');
  return new VideoError(m || 'The video could not be converted.');
}

export type Progress = (fraction: number) => void;
export type Handle = { cancel: () => void };

/**
 * Converts a video file to MP4, MOV or WebM on this device.
 * When the pictures and sound are already in a form the new file type allows, they are copied without re-encoding, which is fast and loses no quality.
 * Otherwise they are re-encoded with the browser's own encoders.
 */
export async function convertVideo(file: File, target: VideoTarget, onProgress: Progress, handle: Handle = { cancel: () => undefined }): Promise<ConvertResult> {
  if (file.size > MAX_VIDEO_BYTES) throw new VideoError(`This file is larger than ${MAX_VIDEO_BYTES / 1024 / 1024} MB. Try a smaller file.`);
  const mb = await import('mediabunny');
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  const warnings: string[] = [];
  try {
    const video = await input.getPrimaryVideoTrack().catch((e) => { throw friendly(e); });
    if (!video) throw new VideoError('No video was found in this file.');
    const output = new mb.Output({
      format: target === 'mp4' ? new mb.Mp4OutputFormat() : target === 'mov' ? new mb.MovOutputFormat() : new mb.WebMOutputFormat(),
      target: new mb.BufferTarget(),
    });
    const conversion = await mb.Conversion.init({ input, output });
    if (!conversion.isValid) throw new VideoError('This video cannot be converted to ' + target.toUpperCase() + ' in your browser.');
    for (const d of conversion.discardedTracks) {
      if (d.reason === 'discarded_by_user') continue;
      if (d.track.type === 'video') throw new VideoError('Your browser cannot convert this video\'s picture format to ' + target.toUpperCase() + '.');
      warnings.push('The sound could not be converted in your browser, so the new file has no sound.');
    }
    handle.cancel = () => { void conversion.cancel(); };
    conversion.onProgress = (p) => onProgress(Math.max(0, Math.min(1, p)));
    await conversion.execute();
    const buffer = (output.target as InstanceType<typeof mb.BufferTarget>).buffer;
    if (!buffer) throw new VideoError('The conversion did not produce a file.');
    return { blob: new Blob([buffer], { type: TARGETS[target].mime }), mime: TARGETS[target].mime, warnings };
  } catch (e) {
    if (e instanceof VideoError) throw e;
    if (e instanceof Error && e.name === 'ConversionCanceledError') throw new VideoError('Cancelled.');
    throw friendly(e);
  } finally {
    input.dispose?.();
  }
}
