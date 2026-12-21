'use client';

import { useEffect, useRef, useState } from 'react';
import { MAX_SVG_BYTES, outputSize, svgSize, withNamespace } from '@/lib/image/svg';
import { download } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { useScreen } from '@/i18n/Screen';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';
const EXT: Record<Format, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const SVG_NOT_SVG = 'This does not look like SVG code. It should start with <svg.';
const SAMPLE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><rect width="200" height="100" rx="12" fill="#1e90ff"/><circle cx="50" cy="50" r="28" fill="#fff"/><text x="95" y="60" font-family="Arial" font-size="32" fill="#fff">SVG</text></svg>';

export function SvgToPng() {
  const { s } = useScreen();
  const [code, setCode] = useState(SAMPLE);
  const [name, setName] = useState('image');
  const [scale, setScale] = useState(2);
  const [format, setFormat] = useState<Format>('image/png');
  const [bg, setBg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState('');
  const urlRef = useRef('');

  const info = code.trim() ? svgSize(code) : null;
  const size = info?.ok ? outputSize(info.width, info.height, scale) : null;

  useEffect(() => {
    if (!info?.ok) return;
    const url = URL.createObjectURL(new Blob([withNamespace(code)], { type: 'image/svg+xml' }));
    const old = urlRef.current;
    urlRef.current = url;
    const t = setTimeout(() => setPreview(url), 0);
    return () => { clearTimeout(t); setTimeout(() => URL.revokeObjectURL(old || url), 1000); };
  }, [code, info?.ok]);

  const onFile = async (f?: File) => {
    if (!f) return;
    if (f.size > MAX_SVG_BYTES) { setError(s('error.fileTooBig', { name: f.name })); return; }
    setError(''); setCode(await f.text()); setName(f.name.replace(/\.[^.]+$/, '') || 'image');
  };

  const convert = async () => {
    if (!info?.ok || !size) return;
    setBusy(true); setError('');
    try {
      const img = new Image();
      img.src = URL.createObjectURL(new Blob([withNamespace(code)], { type: 'image/svg+xml' }));
      await img.decode();
      const c = document.createElement('canvas');
      c.width = size.width; c.height = size.height;
      const ctx = c.getContext('2d')!;
      const fill = bg || (format === 'image/png' ? '' : '#ffffff');
      if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      const blob: Blob | null = await new Promise((r) => c.toBlob(r, format, 0.92));
      if (!blob) throw new Error('encode');
      download(blob, `${name}.${EXT[format]}`);
    } catch {
      setError(s('error.drawFailed'));
    } finally { setBusy(false); }
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <label className="field"><span>{s('chooseFile')}</span><input type="file" accept=".svg,image/svg+xml" data-testid="file-input" onChange={(e) => onFile(e.target.files?.[0])} /></label>
      <label className="field"><span>{s('pasteCode')}</span>
        <textarea className="wc-text code" rows={8} value={code} onChange={(e) => setCode(e.target.value)} data-testid="svg-code" spellCheck={false} />
      </label>
      {info && !info.ok && <p className="error" role="status">{info.error === SVG_NOT_SVG ? s('error.notSvg') : info.error}</p>}
      {info?.ok && (
        <>
          <div className="controls">
            <label className="field"><span>{s('format')}</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as Format)} data-testid="svg-format"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select>
            </label>
            <label className="field"><span>{s('size')}</span>
              <select value={scale} onChange={(e) => setScale(Number(e.target.value))} data-testid="svg-scale">{[1, 2, 3, 4].map((x) => <option key={x} value={x}>{x}x</option>)}</select>
            </label>
            <label className="field"><span>{s('background')}</span>
              <select value={bg} onChange={(e) => setBg(e.target.value)} data-testid="svg-bg"><option value="">{format === 'image/png' ? s('bg.transparent') : s('bg.white')}</option><option value="#ffffff">{s('bg.white')}</option><option value="#000000">{s('bg.black')}</option></select>
            </label>
          </div>
          {size ? <p className="muted" data-testid="svg-size">{s('sizeInfo', { width: size.width, height: size.height, svgWidth: info.width, svgHeight: info.height })}</p> : <p className="error" role="status">{s('error.tooLarge')}</p>}
          {preview && (
            <div className="svg-preview" aria-label={s('preview')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt={s('previewAlt')} />
            </div>
          )}
          <div className="actions"><button type="button" className="btn btn-primary" onClick={convert} disabled={!size || busy}>{busy ? s('converting') : s('downloadFormat', { format: EXT[format].toUpperCase() })}</button></div>
        </>
      )}
      {error && <p className="error" role="alert" data-testid="svg-error">{error}</p>}
      <p className="muted"><small>{s('privacy', { size: formatBytes(new Blob([code]).size) })}</small></p>
    </section>
  );
}
