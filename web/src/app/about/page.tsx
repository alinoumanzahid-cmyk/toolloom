import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About Us',
  description: `Learn what ${SITE_NAME} is, why our tools run privately in your browser, and how we keep them free.`,
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <LegalPage title="About Us">
      <p>{SITE_NAME} is a growing collection of simple, fast online tools. We started with image tools because people need to shrink, resize and convert pictures all the time, and many sites ask you to upload private photos to do it. We have since added everyday text and calculation tools too.</p>
      <h2>Private by design</h2>
      <p>Our tools run inside your web browser. Your images are processed on your own device and are never sent to our servers.</p>
      <h2>Free to use</h2>
      <p>The tools are free with no sign-up. We plan to pay for the site with advertising, which will never block the tools or be disguised as part of them.</p>
      <h2>What is next</h2>
      <p>We add tools based on what people search for and need most. Try the <Link href="/image-compressor">Image Compressor</Link> or the <Link href="/image-resizer">Image Resizer</Link>, and tell us what to build next on the <Link href="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}
