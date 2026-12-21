'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n/I18n';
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
  const { tr } = useI18n();
  if (!GA_ID) return null;
  return (
    <button type="button" className="link-button" onClick={() => writeConsent(null)}>
      {tr('footer.privacySettings')}
    </button>
  );
}

/** Consent banner plus Google Analytics. Analytics loads only after the visitor accepts. */
export function Analytics() {
  const { tr } = useI18n();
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
        <div className="consent-banner" role="region" aria-label={tr('consent.label')}>
          <p>
            {tr('consent.text')}{' '}
            <Link href="/privacy#cookies" lang="en">{tr('consent.privacy')}</Link>
          </p>
          <div className="consent-actions">
            <button type="button" className="btn" onClick={() => writeConsent('denied')}>{tr('consent.decline')}</button>
            <button type="button" className="btn btn-primary" onClick={() => writeConsent('granted')}>{tr('consent.accept')}</button>
          </div>
        </div>
      )}
    </>
  );
}
