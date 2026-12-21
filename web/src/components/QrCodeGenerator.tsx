'use client';

import { useMemo, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { download } from '@/lib/image/codec';
import { ECC_LEVELS, contrastRatio, isHex, makeQr, qrCanvas, qrPath, qrSvg, type Ecc } from '@/lib/qr/qr';
import { Card } from './CalcParts';

export function QrCodeGenerator() {
  const { s } = useScreen();
  const eccLabels: Record<Ecc, string> = { L: s('ecc.L'), M: s('ecc.M'), Q: s('ecc.Q'), H: s('ecc.H') };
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
      if (!blob) throw new Error(s('error.image'));
      download(blob, 'qr-code.png');
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : s('error.generic'));
    }
  };
  const saveSvg = () => {
    if (!qr.ok) return;
    download(new Blob([qrSvg(qr.dark, margin, size, fg, bg)], { type: 'image/svg+xml' }), 'qr-code.svg');
  };

  const total = qr.ok ? qr.modules + margin * 2 : 0;
  return (
    <div className="calc-grid">
      <Card title={s('contentTitle')}>
        <label htmlFor="qr-text" className="visually-hidden">{s('textLabel')}</label>
        <textarea id="qr-text" className="wc-text" rows={4} placeholder="https://example.com" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="controls">
          <label className="field">
            <span>{s('eccLabel')}</span>
            <select value={ecc} onChange={(e) => setEcc(e.target.value as Ecc)}>
              {ECC_LEVELS.map((l) => <option key={l.id} value={l.id}>{eccLabels[l.id]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{s('sizeLabel')} <strong>{s('sizeValue', { size })}</strong></span>
            <input type="range" min={128} max={1024} step={32} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label={s('sizeAria')} />
          </label>
          <label className="field">
            <span>{s('marginLabel')} <strong>{s('marginValue', { margin })}</strong></span>
            <input type="range" min={0} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} aria-label={s('marginAria')} />
          </label>
          <label className="field"><span>{s('codeColour')}</span><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} aria-label={s('codeColour')} /></label>
          <label className="field"><span>{s('bgColour')}</span><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} aria-label={s('bgColour')} /></label>
        </div>
        {colours && ratio < 3 && <p className="error" role="status">{s('warn.similar')}</p>}
        {colours && ratio >= 3 && fg.toLowerCase() > bg.toLowerCase() && <p className="muted note" role="status">{s('warn.darker')}</p>}
      </Card>
      <Card title={s('resultTitle')}>
        {qr.ok ? (
          <div>
            <svg className="qr-preview" viewBox={`0 0 ${total} ${total}`} shapeRendering="crispEdges" role="img" aria-label={s('qrAria')} data-testid="qr-svg">
              <rect width={total} height={total} fill={colours ? bg : '#ffffff'} />
              <path d={qrPath(qr.dark, margin)} fill={colours ? fg : '#000000'} />
            </svg>
            <p className="muted note" data-testid="qr-info">{s('info', { version: qr.version, modules: qr.modules })}</p>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={savePng}>{s('downloadPng')}</button>
              <button type="button" className="btn" onClick={saveSvg}>{s('downloadSvg')}</button>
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
