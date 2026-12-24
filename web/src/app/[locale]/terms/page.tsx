import { notFound } from 'next/navigation';
import type { LocaleParams } from '@/i18n/seo';
import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { COUNTRY, OPERATOR, POLICY_UPDATED, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: `The terms for using ${SITE_NAME}, including acceptable use, disclaimers and limits of liability.`,
  alternates: { canonical: '/terms' },
  openGraph: { images: ['/opengraph-image'] },
};

export default async function Terms({ params }: LocaleParams) {
  if ((await params).locale !== 'en') notFound();
  return (
    <LegalPage title="Terms and Conditions" updated={POLICY_UPDATED}>
      <p>By using {SITE_NAME}, operated by {OPERATOR}, you agree to these terms. If you do not agree, please do not use the site.</p>

      <h2>Using the tools</h2>
      <p>The tools are provided free of charge for lawful personal and commercial use. You are responsible for the files you process and must have the right to use them. Do not misuse the site, attempt to disrupt it, or use automated means to overload it.</p>

      <h2>Your content</h2>
      <p>You keep all rights to your files. Because processing happens on your device, we do not receive or store them.</p>

      <h2>No warranty</h2>
      <p>The tools are provided &quot;as is&quot; without warranties of any kind. We try to make results accurate and reliable, but we cannot guarantee that the tools will be error-free or suit your purpose. Keep a copy of your original files, as results may differ in quality or size from what you expect.</p>

      <h2>Limitation of liability</h2>
      <p>To the fullest extent permitted by law, we are not liable for any loss or damage arising from use of the site or the tools. Nothing in these terms limits liability that cannot be limited by law.</p>

      <h2>Advertising and third-party links</h2>
      <p>The site may display advertising and links to third-party sites. We are not responsible for third-party content.</p>

      <h2>Changes and governing law</h2>
      <p>We may change these terms and the site at any time. Continued use means you accept the updated terms. These terms are governed by the laws of {COUNTRY}.</p>
    </LegalPage>
  );
}
