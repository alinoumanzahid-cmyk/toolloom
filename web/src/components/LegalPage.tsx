import type { ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';

export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="container legal">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: title }]} />
      <h1>{title}</h1>
      {updated && <p className="muted">Last updated: {updated}</p>}
      <div className="content">{children}</div>
    </div>
  );
}
