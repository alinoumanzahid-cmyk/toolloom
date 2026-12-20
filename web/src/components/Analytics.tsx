'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { CONSENT_EVENT, CONSENT_KEY, GA_ID, parseConsent, type Consent } from '@/lib/analytics';

function readConsent(): Consent | null {
  try { return parseConsent(window.localStorage.getItem(CONSENT_KEY)); } catch { return null; }
}

function writeConsent(value: Consent | null) {
  try {
    if (value) window.localStorage.setItem(CONSENT_KEY, value);
    else window.localStorage.removeItem(CONSENT_KEY);
  } catch { /* storage blocked: the choice only lasts for this page */ }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

/** Footer button that lets a visitor open the consent banner again. Shown only when analytics is configured. */
export function PrivacySettingsButton() {
  if (!GA_ID) return null;
  return (
    <button type="button" className="link-button" onClick={() => writeConsent(null)}>
      Privacy settings
    </button>
  );
}

/** Consent banner plus Google Analytics. Analytics loads only after the visitor accepts. */
export function Analytics() {
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => {
    const sync = () => { setConsent(readConsent()); setReady(true); };
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(CONSENT_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);

  if (!GA_ID || !ready) return null;

  return (
    <>
      {consent === 'granted' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
        </>
      )}
      {consent === null && (
        <div className="consent-banner" role="region" aria-label="Cookie consent">
          <p>
            We would like to use Google Analytics to count visits and see which tools people use. It sets cookies. Your files and text never leave your device either way.{' '}
            <a href="/privacy#cookies">Privacy Policy</a>
          </p>
          <div className="consent-actions">
            <button type="button" className="btn" onClick={() => writeConsent('denied')}>Decline</button>
            <button type="button" className="btn btn-primary" onClick={() => writeConsent('granted')}>Accept</button>
          </div>
        </div>
      )}
    </>
  );
}
