'use client';

import Link from 'next/link';
import { useI18n } from '@/i18n/I18n';

export default function NotFound() {
  const { tr, href } = useI18n();
  return (
    <div className="container hero">
      <h1>{tr('notFound.title')}</h1>
      <p className="lead">{tr('notFound.lead')}</p>
      <Link href={href('/')} className="btn btn-primary">{tr('notFound.cta')}</Link>
    </div>
  );
}
