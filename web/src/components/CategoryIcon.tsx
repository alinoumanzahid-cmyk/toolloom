const PATHS: Record<string, string> = {
  images: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M9 9.5h.01',
  pdf: 'M7 3h7l4 4v14H7zM14 3v4h4M9.5 13h5M9.5 17h5',
  calculators: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  converters: 'M4 8h13l-3-3M20 16H7l3 3',
  dates: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  text: 'M5 6h14M5 11h14M5 16h9',
  security: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9.5 12l2 2 3-4',
  generators: 'M13 3L5 14h6l-1 7 8-11h-6z',
  developer: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  other: 'M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
};

export function CategoryIcon({ category }: { category: string }) {
  return (
    <span className="card-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={PATHS[category] ?? PATHS.other} />
      </svg>
    </span>
  );
}
