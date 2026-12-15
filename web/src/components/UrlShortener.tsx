'use client';

import { useState } from 'react';

type Made = { short: string; target: string };

async function post(path: string, body: unknown): Promise<{ ok: boolean; [k: string]: unknown }> {
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return await res.json();
  } catch {
    return { ok: false, error: 'Could not reach the service. Check your connection and try again.' };
  }
}

export function UrlShortener() {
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
    else setError(String(r.error ?? 'Something went wrong.'));
  };
  const copy = async () => {
    if (!made) return;
    try { await navigator.clipboard.writeText(made.short); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };
  const report = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportMsg(''); setReportOk(false);
    const r = await post('/api/report-link', { link, reason });
    if (r.ok) { setReportOk(true); setReportMsg(r.disabled ? 'Thank you. This link has been switched off.' : 'Thank you. Your report was received.'); }
    else setReportMsg(String(r.error ?? 'Something went wrong.'));
  };

  return (
    <section className="tool-box" aria-label="URL shortener">
      <form onSubmit={shorten}>
        <label className="field"><span>Link to shorten</span>
          <input type="text" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/a/very/long/page" spellCheck={false} autoComplete="off" /></label>
        <div className="actions"><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Shortening…' : 'Shorten link'}</button></div>
      </form>
      <p className="muted"><small>Unlike our other tools, this one stores your link on our server so the short link can work. Do not shorten links that contain private information. Read the privacy policy for details.</small></p>
      {error && <p className="error" role="status">{error}</p>}
      {made && (
        <div role="status" aria-live="polite">
          <p>Your short link:</p>
          <p className="big-result" data-testid="short-link"><a href={made.short}>{made.short}</a></p>
          <p className="muted nowrap-ok"><small>Goes to {made.target}</small></p>
          <div className="actions"><button type="button" className="btn btn-primary" onClick={copy}>{copied ? 'Copied' : 'Copy short link'}</button></div>
        </div>
      )}

      <h2>Report a link</h2>
      <p className="muted">Found a short link used for spam, scams, malware or anything illegal? Report it here. A link reported by three different people is switched off.</p>
      <form onSubmit={report}>
        <label className="field"><span>Short link to report</span>
          <input type="text" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…/s/abc2345" spellCheck={false} autoComplete="off" /></label>
        <label className="field"><span>Reason</span>
          <select value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="spam">Spam</option><option value="phishing">Scam or phishing</option><option value="malware">Malware</option><option value="illegal">Illegal content</option><option value="other">Something else</option>
          </select></label>
        <div className="actions"><button type="submit" className="btn">Send report</button></div>
      </form>
      {reportMsg && <p className={reportOk ? 'ok' : 'error'} role="status" data-testid="report-msg">{reportMsg}</p>}
    </section>
  );
}
