import { notFound } from 'next/navigation';
import type { LocaleParams } from '@/i18n/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About Us',
  description: `Learn what ${SITE_NAME} is, why our tools run privately in your browser, and how we keep them free.`,
  alternates: { canonical: '/about' },
  openGraph: { images: ['/opengraph-image'] },
};

export default async function About({ params }: LocaleParams) {
  if ((await params).locale !== 'en') notFound();
  return (
    <LegalPage title="About Us">
      <p>{SITE_NAME} is a growing collection of simple, fast online tools. It covers PDF files, images, video, text, code, dates, money and more. Many sites ask you to upload a private file just to shrink or convert it. We built ToolLoom so you do not have to.</p>
      <h2>Private by design</h2>
      <p>Your files and what you type are processed inside your web browser, on your own device, and are not sent to our servers. A few tools need the internet for one job: the currency converter fetches exchange rates, and the URL shortener saves the link you ask it to shorten.</p>
      <h2>Free to use</h2>
      <p>The tools are free with no sign-up. We plan to pay for the site with advertising, which will never block the tools or be disguised as part of them.</p>
      <h2>What is next</h2>
      <p>We add tools based on what people search for and need most. Start with the <Link href="/tools/pdf">PDF tools</Link> or the <Link href="/tools/calculators">calculators</Link>, and tell us what to build next on the <Link href="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}
