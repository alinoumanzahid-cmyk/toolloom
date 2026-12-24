import { notFound } from 'next/navigation';
import type { LocaleParams } from '@/i18n/seo';
import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: `Contact ${SITE_NAME} with questions, bug reports, feedback or tool requests.`,
  alternates: { canonical: '/contact' },
  openGraph: { images: ['/opengraph-image'] },
};

export default async function Contact({ params }: LocaleParams) {
  if ((await params).locale !== 'en') notFound();
  return (
    <LegalPage title="Contact Us">
      <p>We read every message. Write to us about bugs, questions, privacy requests or tools you would like to see.</p>
      <p><strong>Email:</strong> <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      <p>For bug reports, please include your browser, your device, and what you were doing. Please do not email us private images, as the tools do not need them.</p>
    </LegalPage>
  );
}
