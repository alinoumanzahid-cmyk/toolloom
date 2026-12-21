'use client';

import { useState } from 'react';
import { passwordStrength } from '@/lib/security/strength';
import { useScreen } from '@/i18n/Screen';

const COLORS = ['#e5484d', '#f0883e', '#d9a800', '#46a758', '#2da44e'];

const TIP_KEYS: Record<string, string> = {
  'Avoid runs such as abcd, 1234 or qwerty.': 'tip.sequence',
  'Avoid repeating the same few characters.': 'tip.repeated',
  'A word followed by numbers is easy to guess. Mix them through the password.': 'tip.wordNumbers',
  'This is a very common password. Pick something unique.': 'tip.common',
  'Use at least 12 characters. Length matters more than symbols.': 'tip.length',
  'Mix upper and lower case letters.': 'tip.mixCase',
  'Add some numbers.': 'tip.digits',
  'Adding a symbol or two helps.': 'tip.symbol',
};

export function PasswordStrength() {
  const { s, p } = useScreen();
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const r = passwordStrength(pw);

  // s('label.0') s('label.1') s('label.2') s('label.3') s('label.4')
  // s('check.lower') s('check.upper') s('check.digit') s('check.symbol') s('check.length12')
  // s('tip.sequence') s('tip.repeated') s('tip.wordNumbers') s('tip.common') s('tip.length') s('tip.mixCase') s('tip.digits') s('tip.symbol')
  const tip = (t: string) => (TIP_KEYS[t] ? s(TIP_KEYS[t]) : t);
  // p('time.second') p('time.minute') p('time.hour') p('time.day') p('time.year')
  const crack = (t: string) => {
    if (t === 'less than a second') return s('time.lessThanSecond');
    if (t === 'over a billion years') return s('time.overBillion');
    let m = /^([\d,]+) (second|minute|hour|day|year)s?$/.exec(t);
    if (m) return p(`time.${m[2]}`, Number(m[1].replace(/,/g, '')), { n: m[1] });
    m = /^([\d,]+) (thousand|million) years$/.exec(t);
    if (m) return m[2] === 'thousand' ? s('time.thousandYears', { n: m[1] }) : s('time.millionYears', { n: m[1] });
    return t;
  };

  return (
    <section className="tool-box" aria-label={s('title')}>
      <label className="field"><span>{s('input')}</span>
        <input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" spellCheck={false} data-testid="pw-input" />
      </label>
      <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> {s('show')}</label>
      <p className="muted"><small>{s('privacy')}</small></p>
      {r ? (
        <div role="status" aria-live="polite">
          <div className="strength-bar" aria-hidden="true"><span style={{ width: `${(r.score + 1) * 20}%`, background: COLORS[r.score] }} /></div>
          <p className="big-result" data-testid="pw-label" style={{ color: COLORS[r.score] }}>{s(`label.${r.score}`)}</p>
          <dl className="result-list">
            <div><dt>{s('strength')}</dt><dd data-testid="pw-bits">{s('bits', { bits: r.bits })}</dd></div>
            <div><dt>{s('crackTime')}</dt><dd data-testid="pw-time">{crack(r.crackTime)}</dd></div>
            <div><dt>{s('length')}</dt><dd>{s('characters', { n: pw.length })}</dd></div>
          </dl>
          <ul className="check-list" aria-label={s('contains')}>
            {(['lower', 'upper', 'digit', 'symbol', 'length12'] as const).map((k) => (
              <li key={k}>{r.checks[k] ? '✓' : '✗'} {s(`check.${k}`)}</li>
            ))}
          </ul>
          {r.tips.length > 0 && (<><h2>{s('tipsHeading')}</h2><ul data-testid="pw-tips">{r.tips.map((t) => <li key={t}>{tip(t)}</li>)}</ul></>)}
          <p className="muted"><small>{s('crackNote')}</small></p>
        </div>
      ) : <p className="muted">{s('empty')}</p>}
    </section>
  );
}
