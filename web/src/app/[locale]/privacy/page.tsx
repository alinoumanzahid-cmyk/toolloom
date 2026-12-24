import { notFound } from 'next/navigation';
import type { LocaleParams } from '@/i18n/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { ADS } from '@/lib/ads';
import { GA_ID } from '@/lib/analytics';
import { CONTACT_EMAIL, OPERATOR, POLICY_UPDATED, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${SITE_NAME} handles your data. Our tools process images on your device and never upload them.`,
  alternates: { canonical: '/privacy' },
  openGraph: { images: ['/opengraph-image'] },
};

export default async function Privacy({ params }: LocaleParams) {
  if ((await params).locale !== 'en') notFound();
  return (
    <LegalPage title="Privacy Policy" updated={POLICY_UPDATED}>
      <p>This policy explains what happens to your information when you use {SITE_NAME}, operated by {OPERATOR} (&quot;we&quot;, &quot;us&quot;).</p>

      <h2>Your images and files</h2>
      <p>Images you add to our tools are processed locally in your browser. They are not uploaded, stored or seen by us. When you close or refresh the page they are gone.</p>

      <h2>Exchange rates</h2>
      <p>The Currency Converter downloads a table of daily exchange rates from ExchangeRate-API (open.er-api.com). Your browser makes this request directly, so ExchangeRate-API can see your IP address, as with any website you visit. The amounts and currencies you choose are never sent anywhere. The rate table is saved on your device for up to six hours. No other tool contacts a third party.</p>

      <h2>URL Shortener</h2>
      <p>The URL Shortener is the one tool that stores something. When you shorten a link we store the web address you entered and the short code we made for it, so the short link can send people to it. We keep a one-way scrambled form of your IP address for up to an hour to limit how many links one person can make, and for up to a week to count reports without counting the same person twice. We do not store your IP address in readable form. Short links do not expire, and we do not track who clicks them. If someone reports a link, we keep the short code, the reason and the time of the report. Links used for spam, scams, malware or anything illegal may be switched off. We store this information with Upstash (a database service) through our hosting provider. You can ask us to remove a short link by contacting us.</p>

      <h2>Information we collect</h2>
      <p>We do not ask you to create an account and we do not collect names, addresses or payment details. On calculators with a region menu, our hosting provider tells us which country your visit comes from; we save that country code, and any region you pick, in a cookie so the page shows the right currency and units. Our hosting provider may keep standard server logs (such as your IP address, browser type and the page requested) for security and reliability.</p>
      <p>If you email us, we receive your email address and message and use them only to reply.</p>

      <h2 id="cookies">Cookies, analytics and advertising</h2>
      {ADS.enabled ? (
        <p>
          This site shows advertising provided by Google AdSense. Google and its partners may use cookies and similar technologies to show and measure ads, including personalised ads where you have agreed to this. Where required by law (for example in the UK and European Economic Area) we ask for your consent first, and you can change your choice at any time using the privacy settings link on this site. Learn how Google uses information from sites that use its services at{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">policies.google.com/technologies/partner-sites</a>.
        </p>
      ) : null}
      {GA_ID ? (
        <p>
          With your consent, we use Google Analytics to count visits and see which pages and tools are used. It sets cookies and sends Google your IP address, the pages you view, your approximate location, and your browser and device type. It never receives the files or text you put into a tool, because those stay on your device. Nothing from Google Analytics loads until you press Accept in the consent banner. If you press Decline, no analytics cookies are set. You can change your choice at any time with the Privacy settings button at the bottom of every page. Learn how Google uses this data at{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">policies.google.com/technologies/partner-sites</a>.
        </p>
      ) : (
        <p>At the time of writing this site does not use analytics cookies.</p>
      )}
      {!ADS.enabled && <p>We plan to add Google advertising in the future. Before we do, we will update this policy and, where the law requires it, ask for your consent through a consent banner. Advertising partners such as Google may then use cookies or similar technologies to show and measure ads. You will be able to change your choice at any time.</p>}

      <h2>Your rights</h2>
      <p>Depending on where you live (for example the UK, the EU, California, Canada or Australia) you may have rights to access, correct or delete personal data we hold about you, and to object to or restrict its use. Email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will respond within a reasonable time.</p>

      <h2>Children</h2>
      <p>The site is not directed at children under 13 and we do not knowingly collect their personal information.</p>

      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows the latest version. Questions? See our <Link href="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}
