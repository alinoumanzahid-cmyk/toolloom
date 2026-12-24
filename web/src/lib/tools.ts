import generated from '@/generated/tools.json';

export type Faq = { q: string; a: string };
export type ToolSection = { heading: string; paragraphs: string[]; table?: string[][] };
export type Tool = {
  slug: string;
  name: string;
  category: string;
  title: string;
  description: string;
  summary: string;
  status: 'draft' | 'published';
  privacy?: string;
  howTo: string[];
  benefits: string[];
  examples: string[];
  faq: Faq[];
  sections?: ToolSection[];
  related: string[];
  platforms: string[];
};

export const CATEGORY_LABELS: Record<string, string> = {
  images: 'Image tools',
  text: 'Text tools',
  calculators: 'Calculators',
  converters: 'Converters',
  dates: 'Date and time',
  developer: 'Developer tools',
  security: 'Security',
  generators: 'Generators',
  pdf: 'PDF tools',
  other: 'Other',
};

const all = generated as unknown as Tool[];

export const publishedTools = (): Tool[] => all.filter((t) => t.status === 'published');
export const getTool = (slug: string): Tool | undefined => publishedTools().find((t) => t.slug === slug);
export const relatedTools = (tool: Tool): Tool[] =>
  tool.related.map((s) => getTool(s)).filter((t): t is Tool => Boolean(t));
export const toolsByCategory = (): [string, Tool[]][] => {
  const map = new Map<string, Tool[]>();
  for (const t of publishedTools()) map.set(t.category, [...(map.get(t.category) ?? []), t]);
  return [...map.entries()];
};

export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return publishedTools();
  return publishedTools().filter((t) =>
    `${t.name} ${t.summary} ${t.category} ${CATEGORY_LABELS[t.category] ?? ''}`.toLowerCase().includes(q),
  );
}
