'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';

type Made = { short: string; target: string };

async function post(path: string, body: unknown): Promise<{ ok: boolean; network?: boolean; [k: string]: unknown }> {
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return await res.json();
  } catch {
    return { ok: false, network: true };
  }
}

const REASONS = ['spam', 'phishing', 'malware', 'illegal', 'other'] as const;

export function UrlShortener() {
  const { s } = useScreen();
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [made, setMade] = useState<Made | null>(null);
  const [copied, setCopied] = useState(false);

  const [link, setLink] = useState('');
  const [reason, setReason] = useState('spam');
  const [reportMsg, setReportMsg] = useState('');
  const [reportOk, setReportOk] = useState(false);

  const shorten = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMade(null); setBusy(true);
    const r = await post('/api/shorten', { url });
    setBusy(false);
    if (r.ok) setMade({ short: String(r.short), target: String(r.target) });
    else setError(r.network ? s('error.network') : String(r.error ?? s('error.generic')));
  };
  const copy = async () => {
    if (!made) return;
    try { await navigator.clipboard.writeText(made.short); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };
  const report = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportMsg(''); setReportOk(false);
    const r = await post('/api/report-link', { link, reason });
    if (r.ok) { setReportOk(true); setReportMsg(r.disabled ? s('report.disabled') : s('report.received')); }
    else setReportMsg(r.network ? s('error.network') : String(r.error ?? s('error.generic')));
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      <form className="stack-form" onSubmit={shorten}>
        <label className="field"><span>{s('linkLabel')}</span>
          <input type="text" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={s('linkPlaceholder')} spellCheck={false} autoComplete="off" /></label>
        <div className="actions"><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? s('shortening') : s('shorten')}</button></div>
      </form>
      <p className="muted"><small>{s('privacyNote')}</small></p>
      {error && <p className="error" role="status">{error}</p>}
      {made && (
        <div className="short-result" role="status" aria-live="polite">
          <p>{s('yourShortLink')}</p>
          <p className="big-result" data-testid="short-link"><a href={made.short}>{made.short.replace(/^https?:\/\//, '')}</a></p>
          <p className="muted"><small>{s('goesTo', { target: made.target })}</small></p>
          <div className="actions"><button type="button" className="btn btn-primary" onClick={copy}>{copied ? s('common.copied') : s('copyShort')}</button></div>
        </div>
      )}

      <h2>{s('reportTitle')}</h2>
      <p className="muted">{s('reportIntro')}</p>
      <form className="stack-form" onSubmit={report}>
        <label className="field"><span>{s('reportLinkLabel')}</span>
          <input type="text" value={link} onChange={(e) => setLink(e.target.value)} placeholder={s('reportLinkPlaceholder')} spellCheck={false} autoComplete="off" /></label>
        <label className="field"><span>{s('reasonLabel')}</span>
          <select value={reason} onChange={(e) => setReason(e.target.value)}>
            {/* s('reason.spam') s('reason.phishing') s('reason.malware') s('reason.illegal') s('reason.else') */}
            {REASONS.map((id) => <option key={id} value={id}>{s(`reason.${id === 'other' ? 'else' : id}`)}</option>)}
          </select></label>
        <div className="actions"><button type="submit" className="btn">{s('sendReport')}</button></div>
      </form>
      {reportMsg && <p className={reportOk ? 'ok' : 'error'} role="status" data-testid="report-msg">{reportMsg}</p>}
    </section>
  );
}
