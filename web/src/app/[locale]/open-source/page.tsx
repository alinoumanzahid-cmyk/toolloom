import { notFound } from 'next/navigation';
import type { LocaleParams } from '@/i18n/seo';
import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Open source software we use',
  description: `The open-source software behind ${SITE_NAME}, with licences and links to the source code.`,
  alternates: { canonical: '/open-source' },
  openGraph: { images: ['/opengraph-image'] },
};

const LIST: { name: string; use: string; licence: string; href: string }[] = [
  { name: 'FFmpeg (compiled to WebAssembly by ffmpeg.wasm, with x264)', use: 'AVI, WMV, FLV and MPEG converters, MP4 to MP3 and Video Compressor', licence: 'GNU GPL version 2 or later', href: 'https://github.com/ffmpegwasm/ffmpeg.wasm' },
  { name: 'mediabunny', use: 'MOV, MP4, MKV, WebM, 3GP, MTS and GIF converters', licence: 'MPL 2.0', href: 'https://github.com/Vanilagy/mediabunny' },
  { name: 'libheif-js and libheif', use: 'HEIC to JPG', licence: 'LGPL 3.0', href: 'https://github.com/catdad-experiments/libheif-js' },
  { name: 'Tesseract.js, Tesseract OCR and the English model', use: 'Image to Text', licence: 'Apache 2.0', href: 'https://github.com/naptha/tesseract.js' },
  { name: 'pdf.js', use: 'PDF to JPG', licence: 'Apache 2.0', href: 'https://github.com/mozilla/pdf.js' },
  { name: 'pdf-lib', use: 'PDF tools and the invoice generator', licence: 'MIT', href: 'https://github.com/Hopding/pdf-lib' },
  { name: 'Terser', use: 'JavaScript Minifier', licence: 'BSD 2-Clause', href: 'https://github.com/terser/terser' },
  { name: 'qrcode-generator', use: 'QR Code Generator', licence: 'MIT', href: 'https://github.com/kazuhikoarase/qrcode-generator' },
  { name: 'Next.js and React', use: 'The website itself', licence: 'MIT', href: 'https://github.com/vercel/next.js' },
];

export default async function OpenSource({ params }: LocaleParams) {
  if ((await params).locale !== 'en') notFound();
  return (
    <LegalPage title="Open source software we use">
      <p>{SITE_NAME} is built with open-source software. Thank you to everyone who makes it. The main parts, their licences and where to get their source code are listed here.</p>
      <ul>
        {LIST.map((i) => (
          <li key={i.name}><strong>{i.name}</strong> — {i.use}. Licence: {i.licence}. <a href={i.href} rel="noopener noreferrer">Source code</a></li>
        ))}
      </ul>
      <h2>About the video converters that use FFmpeg</h2>
      <p>The AVI, WMV, FLV and MPEG converters, MP4 to MP3 and the Video Compressor load FFmpeg as a separate WebAssembly program (<code>/ffmpeg/ffmpeg-core.wasm</code>) the first time you use them. It is licensed under the GNU General Public License version 2 or later, because it includes x264, x265 and other GPL parts. We do not modify it. The files are served unchanged from the ffmpeg.wasm project&apos;s <code>@ffmpeg/core</code> package, version 0.12.10. The full licence text is at <a href="/ffmpeg/GPL-2.0.txt">/ffmpeg/GPL-2.0.txt</a>, with a notice at <a href="/ffmpeg/LICENSE.txt">/ffmpeg/LICENSE.txt</a>.</p>
      <p>Corresponding source code for this exact build:</p>
      <ul>
        <li>Build scripts: <a href="https://github.com/ffmpegwasm/ffmpeg.wasm/tree/v0.12.10" rel="noopener noreferrer">ffmpeg.wasm v0.12.10</a></li>
        <li>FFmpeg n5.1.4: <a href="https://git.ffmpeg.org/gitweb/ffmpeg.git/tree/refs/tags/n5.1.4" rel="noopener noreferrer">git.ffmpeg.org</a></li>
        <li>x264 (ffmpegwasm fork, branch 4-cores): <a href="https://github.com/ffmpegwasm/x264/tree/4-cores" rel="noopener noreferrer">github.com/ffmpegwasm/x264</a></li>
        <li>x265 3.4 (ffmpegwasm fork): <a href="https://github.com/ffmpegwasm/x265/tree/3.4" rel="noopener noreferrer">github.com/ffmpegwasm/x265</a></li>
        <li>The other libraries are listed in the build&apos;s <a href="https://github.com/ffmpegwasm/ffmpeg.wasm/blob/v0.12.10/Dockerfile" rel="noopener noreferrer">Dockerfile</a>.</li>
      </ul>
      <p>You can also ask us for a copy of the source code: email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. This offer is valid for at least three years from the date this build was published (21 December 2026).</p>
      <p>The rest of this website is separate from FFmpeg. It talks to it only by sending it files and settings, as you would run a program from a command line.</p>
    </LegalPage>
  );
}
