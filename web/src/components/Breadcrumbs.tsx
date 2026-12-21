import Link from 'next/link';

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items, label = 'Breadcrumb' }: { items: Crumb[]; label?: string }) {
  return (
    <nav aria-label={label} className="breadcrumbs">
      <ol>
        {items.map((c, i) => (
          <li key={c.name} aria-current={i === items.length - 1 ? 'page' : undefined}>
            {c.href ? <Link href={c.href}>{c.name}</Link> : c.name}
          </li>
        ))}
      </ol>
    </nav>
  );
}
