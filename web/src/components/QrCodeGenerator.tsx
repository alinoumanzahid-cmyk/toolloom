'use client';

import { useMemo, useState } from 'react';
import { download } from '@/lib/image/codec';
import { ECC_LEVELS, contrastRatio, isHex, makeQr, qrCanvas, qrPath, qrSvg, type Ecc } from '@/lib/qr/qr';
import { Card } from './CalcParts';

export function QrCodeGenerator() {
  const [text, setText] = useState('');
  const [ecc, setEcc] = useState<Ecc>('M');
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(4);
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const [error, setError] = useState('');

  const qr = useMemo(() => makeQr(text, ecc), [text, ecc]);
  const colours = isHex(fg) && isHex(bg);
  const ratio = colours ? contrastRatio(fg, bg) : 0;

  const savePng = async () => {
    if (!qr.ok) return;
    try {
      const canvas = qrCanvas(qr.dark, margin, size, fg, bg);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
      if (!blob) throw new Error('The image could not be created.');
      download(blob, 'qr-code.png');
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };
  const saveSvg = () => {
    if (!qr.ok) return;
    download(new Blob([qrSvg(qr.dark, margin, size, fg, bg)], { type: 'image/svg+xml' }), 'qr-code.svg');
  };

  const total = qr.ok ? qr.modules + margin * 2 : 0;
  return (
    <div className="calc-grid">
      <Card title="Your QR code content">
        <label htmlFor="qr-text" className="visually-hidden">Text or link</label>
        <textarea id="qr-text" className="wc-text" rows={4} placeholder="https://example.com" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="controls">
          <label className="field">
            <span>Error correction</span>
            <select value={ecc} onChange={(e) => setEcc(e.target.value as Ecc)}>
              {ECC_LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Size: <strong>{size} px</strong></span>
            <input type="range" min={128} max={1024} step={32} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label="Image size" />
          </label>
          <label className="field">
            <span>Margin: <strong>{margin} modules</strong></span>
            <input type="range" min={0} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} aria-label="Margin" />
          </label>
          <label className="field"><span>Code colour</span><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} aria-label="Code colour" /></label>
          <label className="field"><span>Background colour</span><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Background colour" /></label>
        </div>
        {colours && ratio < 3 && <p className="error" role="status">These colours are too similar. The code may not scan. Use a dark code on a light background.</p>}
        {colours && ratio >= 3 && fg.toLowerCase() > bg.toLowerCase() && <p className="muted note" role="status">Many scanners need a darker code on a lighter background. Test it with your phone.</p>}
      </Card>
      <Card title="Your QR code">
        {qr.ok ? (
          <div>
            <svg className="qr-preview" viewBox={`0 0 ${total} ${total}`} shapeRendering="crispEdges" role="img" aria-label="Your QR code" data-testid="qr-svg">
              <rect width={total} height={total} fill={colours ? bg : '#ffffff'} />
              <path d={qrPath(qr.dark, margin)} fill={colours ? fg : '#000000'} />
            </svg>
            <p className="muted note" data-testid="qr-info">Version {qr.version} ({qr.modules} × {qr.modules} modules)</p>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={savePng}>Download PNG</button>
              <button type="button" className="btn" onClick={saveSvg}>Download SVG</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
          </div>
        ) : (
          <p className={text === '' ? 'muted' : 'error'} role="status">{qr.error}</p>
        )}
      </Card>
    </div>
  );
}
