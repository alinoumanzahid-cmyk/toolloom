'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { encodeImage } from '@/lib/image/codec';
import { formatBytes, outputName } from '@/lib/image/format';
import {
  PRESETS,
  computeDimensions,
  coverRect,
  fitWithin,
  validateOutput,
  type ResizeMode,
  type Size,
} from '@/lib/image/resize-math';
import { Dropzone } from './Dropzone';
import { ImageList } from './ImageList';
import { useImageBatch, type ProcessResult } from './useImageBatch';

type Format = 'original' | 'image/jpeg' | 'image/png' | 'image/webp';
type Mode = ResizeMode | 'preset';
type PresetFit = 'fit' | 'crop' | 'stretch';
type Settings = {
  mode: Mode;
  width: number | null;
  height: number | null;
  keepAspect: boolean;
  percent: number;
  presetIndex: number;
  presetFit: PresetFit;
  format: Format;
};

function outputSize(original: Size, s: Settings): Size {
  if (s.mode === 'preset') {
    const p = PRESETS[s.presetIndex];
    return s.presetFit === 'fit'
      ? fitWithin(original, p)
      : { width: p.width, height: p.height };
  }
  return computeDimensions({
    original,
    mode: s.mode,
    width: s.width,
    height: s.height,
    keepAspect: s.keepAspect,
    percent: s.percent,
  });
}

const toNumber = (v: string): number | null => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function ImageResizer() {
  const { s } = useScreen();
  const presetLabels = [s('preset.0'), s('preset.1'), s('preset.2'), s('preset.3'), s('preset.4'), s('preset.5'), s('preset.6'), s('preset.7'), s('preset.8')];
  const [mode, setMode] = useState<Mode>('pixels');
  const [width, setWidth] = useState<number | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [driver, setDriver] = useState<'width' | 'height'>('width');
  const [keepAspect, setKeepAspect] = useState(true);
  const [percent, setPercent] = useState(50);
  const [presetIndex, setPresetIndex] = useState(0);
  const [presetFit, setPresetFit] = useState<PresetFit>('fit');
  const [format, setFormat] = useState<Format>('original');

  // With "maintain aspect ratio" only the field being edited counts; the other follows.
  const settings: Settings = {
    mode,
    width: keepAspect && driver === 'height' ? null : width,
    height: keepAspect && driver === 'width' ? null : height,
    keepAspect,
    percent,
    presetIndex,
    presetFit,
    format,
  };

  const { items, messages, loading, addFiles, remove, clear, downloadAll } = useImageBatch<Settings>(
    settings,
    async (d, file, cfg): Promise<ProcessResult> => {
      const size = outputSize({ width: d.width, height: d.height }, cfg);
      const check = validateOutput(size.width, size.height);
      if (!check.ok) throw new Error(check.reason);
      const target = cfg.format === 'original' ? file.type : cfg.format;
      const enc = await encodeImage(d.bitmap, size.width, size.height, target, 0.92, cfg.mode === 'preset' && cfg.presetFit === 'crop' ? coverRect(d, size) : undefined);
      return {
        blob: enc.blob,
        mime: enc.mime,
        name: outputName(file.name, enc.mime, `-${size.width}x${size.height}`),
        width: size.width,
        height: size.height,
        note: enc.fellBack ? s('note.fellBack') : undefined,
      };
    },
  );

  const first = items[0];
  const shown = first ? outputSize({ width: first.width, height: first.height }, settings) : null;
  const done = items.filter((i) => i.result);
  const invalid = shown ? validateOutput(shown.width, shown.height) : { ok: true };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <Dropzone onFiles={addFiles} loading={loading} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">
          {messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}

      <div className="tabs" role="tablist" aria-label={s('methodLabel')}>
        {([['pixels', s('mode.pixels')], ['percent', s('mode.percent')], ['preset', s('mode.preset')]] as [Mode, string][]).map(([m, label]) => (
          <button key={m} role="tab" aria-selected={mode === m} className={`tab${mode === m ? ' tab-active' : ''}`} onClick={() => setMode(m)}>
            {label}
          </button>
        ))}
      </div>

      <div className="controls">
        {mode === 'pixels' && (
          <>
            <label className="field">
              <span>{s('width')}</span>
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={keepAspect && driver === 'height' && shown ? shown.width : (width ?? '')}
                placeholder={first ? String(first.width) : s('auto')}
                onChange={(e) => {
                  setWidth(toNumber(e.target.value));
                  setDriver('width');
                }}
              />
            </label>
            <label className="field">
              <span>{s('height')}</span>
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={keepAspect && driver === 'width' && shown && width ? shown.height : (height ?? '')}
                placeholder={first ? String(first.height) : s('auto')}
                onChange={(e) => {
                  setHeight(toNumber(e.target.value));
                  setDriver('height');
                }}
              />
            </label>
            <label className="check">
              <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} />
              <span>{s('keepAspect')}</span>
            </label>
          </>
        )}
        {mode === 'percent' && (
          <label className="field">
            <span>{s('scale')} <strong>{percent}%</strong></span>
            <input type="range" min={1} max={200} value={percent} onChange={(e) => setPercent(Number(e.target.value))} aria-label={s('percentLabel')} />
          </label>
        )}
        {mode === 'preset' && (
          <>
            <label className="field">
              <span>{s('preset')}</span>
              <select value={presetIndex} onChange={(e) => setPresetIndex(Number(e.target.value))}>
                {PRESETS.map((pr, i) => (
                  <option key={pr.label} value={i}>{presetLabels[i] ?? pr.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{s('shapeDiffers')}</span>
              <select value={presetFit} onChange={(e) => setPresetFit(e.target.value as PresetFit)}>
                <option value="fit">{s('fit')}</option>
                <option value="crop">{s('cropFill')}</option>
                <option value="stretch">{s('stretch')}</option>
              </select>
            </label>
          </>
        )}
        <label className="field">
          <span>{s('outputFormat')}</span>
          <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
            <option value="original">{s('keepFormat')}</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
        </label>
      </div>
      {shown && (
        <p className={invalid.ok ? 'muted' : 'error'} role={invalid.ok ? undefined : 'alert'} aria-live="polite">
          {invalid.ok ? s('firstImage', { width: String(shown.width), height: String(shown.height) }) : (invalid as { reason?: string }).reason}
        </p>
      )}

      {items.length > 0 && (
        <>
          <div className="actions">
            <button type="button" className="btn btn-primary" disabled={done.length === 0} onClick={() => downloadAll('resized-images.zip')}>
              {done.length > 1 ? s('downloadAll') : s('common.download')}
            </button>
            <button type="button" className="btn" onClick={clear}>{s('clearAll')}</button>
          </div>
          <ImageList
            items={items}
            onRemove={remove}
            stats={(it) => (
              <>
                <span>{s('before')} <strong>{it.width} × {it.height}</strong> · {formatBytes(it.file.size)}</span>
                <span>{s('after')} <strong data-testid="after-dims">{it.result!.width} × {it.result!.height}</strong> · {formatBytes(it.result!.blob.size)}</span>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
