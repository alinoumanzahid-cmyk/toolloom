import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdSenseScript } from '@/components/AdSense';
import { Analytics } from '@/components/Analytics';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { NumberScrollGuard } from '@/components/NumberScrollGuard';
import { asLocale, getUi, t } from '@/i18n';
import { I18nProvider } from '@/i18n/I18n';
import { LOCALE_CODES, OG_LOCALES, isLocale, isRtl } from '@/i18n/config';
import type { LocaleParams } from '@/i18n/seo';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '../globals.css';

export const generateStaticParams = () => LOCALE_CODES.map((locale) => ({ locale }));

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = asLocale((await params).locale);
  const tagline = t(getUi(locale), 'site.tagline');
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${SITE_NAME}: ${tagline}`, template: `%s | ${SITE_NAME}` },
    description: tagline,
    openGraph: { siteName: SITE_NAME, type: 'website', locale: OG_LOCALES[locale] },
  };
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b0f14' };

export default async function RootLayout({ children, params }: { children: ReactNode; params: LocaleParams['params'] }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const ui = getUi(locale);
  return (
    <html lang={locale} dir={isRtl(locale) ? 'rtl' : 'ltr'}>
      <body>
        <I18nProvider locale={locale} ui={ui}>
          <a href="#main" className="skip-link">{t(ui, 'skip')}</a>
          <Header locale={locale} />
          <main id="main">{children}</main>
          <Footer locale={locale} />
          <AdSenseScript />
          <Analytics />
          <NumberScrollGuard />
        </I18nProvider>
      </body>
    </html>
  );
}
