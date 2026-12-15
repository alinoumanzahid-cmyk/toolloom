import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Open source software we use',
  description: `The open-source software behind ${SITE_NAME}, with licences and links to the source code.`,
  alternates: { canonical: '/open-source' },
};

const LIST: { name: string; use: string; licence: string; href: string }[] = [
  { name: 'FFmpeg (compiled to WebAssembly by ffmpeg.wasm, with x264)', use: 'AVI, WMV, FLV and MPEG converters', licence: 'GNU GPL version 2 or later', href: 'https://github.com/ffmpegwasm/ffmpeg.wasm' },
  { name: 'mediabunny', use: 'MOV, MP4, MKV, WebM, 3GP, MTS and GIF converters', licence: 'MPL 2.0', href: 'https://github.com/Vanilagy/mediabunny' },
  { name: 'libheif-js and libheif', use: 'HEIC to JPG', licence: 'LGPL 3.0', href: 'https://github.com/catdad-experiments/libheif-js' },
  { name: 'pdf.js', use: 'PDF to JPG', licence: 'Apache 2.0', href: 'https://github.com/mozilla/pdf.js' },
  { name: 'pdf-lib', use: 'PDF tools and the invoice generator', licence: 'MIT', href: 'https://github.com/Hopding/pdf-lib' },
  { name: 'Terser', use: 'JavaScript Minifier', licence: 'BSD 2-Clause', href: 'https://github.com/terser/terser' },
  { name: 'qrcode-generator', use: 'QR Code Generator', licence: 'MIT', href: 'https://github.com/kazuhikoarase/qrcode-generator' },
  { name: 'Next.js and React', use: 'The website itself', licence: 'MIT', href: 'https://github.com/vercel/next.js' },
];

export default function OpenSource() {
  return (
    <LegalPage title="Open source software we use">
      <p>{SITE_NAME} is built with open-source software. Thank you to everyone who makes it. The main parts, their licences and where to get their source code are listed here.</p>
      <ul>
        {LIST.map((i) => (
          <li key={i.name}><strong>{i.name}</strong> — {i.use}. Licence: {i.licence}. <a href={i.href} rel="noopener noreferrer">Source code</a></li>
        ))}
      </ul>
      <h2>About the video converters that use FFmpeg</h2>
      <p>The AVI, WMV, FLV and MPEG converters load FFmpeg as a separate WebAssembly program (<code>/ffmpeg/ffmpeg-core.wasm</code>) the first time you use them. It is licensed under the GNU General Public License version 2 or later. We do not modify it. The files are served unchanged from the ffmpeg.wasm project&apos;s <code>@ffmpeg/core</code> package, version 0.12.10. Its source code and build scripts are at <a href="https://github.com/ffmpegwasm/ffmpeg.wasm" rel="noopener noreferrer">github.com/ffmpegwasm/ffmpeg.wasm</a>, FFmpeg&apos;s source is at <a href="https://ffmpeg.org/" rel="noopener noreferrer">ffmpeg.org</a>, and x264&apos;s is at <a href="https://www.videolan.org/developers/x264.html" rel="noopener noreferrer">videolan.org</a>. The licence text is at <a href="https://www.gnu.org/licenses/old-licenses/gpl-2.0.txt" rel="noopener noreferrer">gnu.org</a>. If you would like a copy of the corresponding source code from us, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      <p>The rest of this website is separate from FFmpeg. It talks to it only by sending it files and settings, as you would run a program from a command line.</p>
    </LegalPage>
  );
}
