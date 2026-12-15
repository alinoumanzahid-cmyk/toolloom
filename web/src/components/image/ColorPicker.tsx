'use client';

import { useEffect, useRef, useState } from 'react';
import { dominantColors, hexToRgb, rgbToHex, rgbToHsl, type Rgb } from '@/lib/image/color';
import { decodeImage } from '@/lib/image/codec';
import { checkFile } from '@/lib/image/validate';
import { Dropzone } from './Dropzone';

const MAX_SIDE = 900;
const fmt = (c: Rgb) => {
  const h = rgbToHsl(c);
  return { hex: rgbToHex(c), rgb: `rgb(${c.r}, ${c.g}, ${c.b})`, hsl: `hsl(${h.h}, ${h.s}%, ${h.l}%)` };
};

export function ColorPicker() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<Rgb | null>(null);
  const [palette, setPalette] = useState<Rgb[]>([]);
  const [copied, setCopied] = useState('');
  const pending = useRef<ImageBitmap | null>(null);

  const onFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const c = checkFile(file);
    if (!c.ok) { setMessage(c.reason); return; }
    setBusy(true);
    setMessage('');
    try {
      const d = await decodeImage(file);
      pending.current = d.bitmap;
      setPicked(null);
      setLoaded(true);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The image could not be read.');
    } finally {
      setBusy(false);
    }
  };

  // Draw once the canvas exists.
  useEffect(() => {
    const bitmap = pending.current;
    const el = canvas.current;
    if (!loaded || !bitmap || !el) return;
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    el.width = Math.max(1, Math.round(bitmap.width * scale));
    el.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = el.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(bitmap, 0, 0, el.width, el.height);
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    const t = setTimeout(() => setPalette(dominantColors(data, 6)), 0);
    return () => clearTimeout(t);
  }, [loaded]);

  const pick = (clientX: number, clientY: number) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d', { willReadFrequently: true });
    if (!el || !ctx) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(el.width - 1, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * el.width)));
    const y = Math.min(el.height - 1, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * el.height)));
    const p = ctx.getImageData(x, y, 1, 1).data;
    setPicked({ r: p[0], g: p[1], b: p[2] });
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setMessage('Your browser blocked copying. Select the text and copy it by hand.');
    }
  };

  const reset = () => { pending.current?.close(); pending.current = null; setLoaded(false); setPicked(null); setPalette([]); };
  const f = picked ? fmt(picked) : null;

  return (
    <section className="tool-box" aria-label="Image color picker">
      {!loaded && <Dropzone onFiles={onFiles} loading={busy} text={{ title: 'Drag and drop an image here', button: 'Choose an image', multiple: false, label: 'Choose an image' }} />}
      {message && <p className="error" role="alert">{message}</p>}
      {loaded && (
        <>
          <p className="muted note">Click or tap anywhere on the image to pick a colour.</p>
          <canvas
            ref={canvas}
            className="crop-canvas picker-canvas"
            role="img"
            aria-label="Your image. Click to pick a colour."
            data-testid="picker-canvas"
            style={{ cursor: 'crosshair' }}
            onClick={(e) => pick(e.clientX, e.clientY)}
          />
          {f && picked && (
            <div className="picked" role="status" aria-live="polite">
              <span className="swatch" style={{ background: f.hex }} aria-hidden="true" />
              <dl className="result-list">
                {(['hex', 'rgb', 'hsl'] as const).map((k) => (
                  <div key={k}>
                    <dt>{k.toUpperCase()}</dt>
                    <dd><code data-testid={`picked-${k}`}>{f[k]}</code> <button type="button" className="btn btn-quiet" onClick={() => copy(f[k])}>{copied === f[k] ? 'Copied' : `Copy ${k.toUpperCase()}`}</button></dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {palette.length > 0 && (
            <>
              <h2 className="picker-h">Main colours in this image</h2>
              <ul className="palette" data-testid="palette">
                {palette.map((c) => {
                  const hex = rgbToHex(c);
                  return (
                    <li key={hex}>
                      <button type="button" className="palette-chip" onClick={() => setPicked(hexToRgb(hex))} aria-label={`Use ${hex}`}>
                        <span className="swatch" style={{ background: hex }} aria-hidden="true" />
                        <code>{hex}</code>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <div className="actions"><button type="button" className="btn" onClick={reset}>Choose another image</button></div>
        </>
      )}
    </section>
  );
}
