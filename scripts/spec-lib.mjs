export const CATEGORIES = ['text', 'calculators', 'converters', 'dates', 'images', 'developer', 'security', 'generators', 'pdf', 'other'];
export const PLATFORMS = ['web', 'android', 'ios'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateTool(tool, file, vectors, allSlugs) {
  const e = [];
  const need = (c, m) => { if (!c) e.push(`${file}: ${m}`); };
  need(typeof tool.slug === 'string' && SLUG.test(tool.slug), 'slug must be lowercase-hyphenated');
  need(file === `${tool.slug}.json`, 'filename must equal slug');
  need(typeof tool.name === 'string' && tool.name.length > 0, 'name required');
  need(CATEGORIES.includes(tool.category), `category must be one of ${CATEGORIES.join(', ')}`);
  need(typeof tool.title === 'string' && tool.title.length >= 30 && tool.title.length <= 60, 'title must be 30-60 characters');
  need(typeof tool.description === 'string' && tool.description.length >= 70 && tool.description.length <= 160, 'description must be 70-160 characters');
  need(['draft', 'published'].includes(tool.status), 'status must be draft or published');
  need(Array.isArray(tool.faq) && tool.faq.every((f) => f && f.q && f.a), 'faq entries need q and a');
  need(tool.sections === undefined || (Array.isArray(tool.sections) && tool.sections.length > 0 &&
    tool.sections.every(section => typeof section?.heading === 'string' && section.heading.trim() &&
      Array.isArray(section.paragraphs) && section.paragraphs.length > 0 &&
      section.paragraphs.every(paragraph => typeof paragraph === 'string' && paragraph.trim()))),
  'sections need a heading and non-empty paragraphs');
  need((tool.sections ?? []).every(({ table }) => table === undefined || (Array.isArray(table) && table.length > 1 &&
    table.every(row => Array.isArray(row) && row.length === table[0].length && row.every(cell => typeof cell === 'string' && cell.trim())))),
  'section tables need a header row and rows of the same width');
  need(Array.isArray(tool.related) && tool.related.every((s) => allSlugs.includes(s) && s !== tool.slug), 'related must list other existing tool slugs');
  need(Array.isArray(tool.platforms) && tool.platforms.length > 0 && tool.platforms.every((p) => PLATFORMS.includes(p)), 'platforms invalid');
  need(tool.privacy === undefined || (typeof tool.privacy === 'string' && tool.privacy.length > 0), 'privacy must be a non-empty string');
  if (tool.status === 'published') {
    need(tool.faq.length >= 3, 'published tools need at least 3 FAQ entries');
    need(typeof tool.summary === 'string' && tool.summary.length > 0, 'published tools need a summary');
    need(Array.isArray(tool.howTo) && tool.howTo.length >= 3, 'published tools need at least 3 howTo steps');
    need(Array.isArray(tool.benefits) && tool.benefits.length >= 3, 'published tools need at least 3 benefits');
    need(Array.isArray(tool.examples) && tool.examples.length >= 2, 'published tools need at least 2 examples');
    need(vectors && vectors.cases && vectors.cases.length >= 5, 'published tools need at least 5 test vector cases');
  }
  if (vectors) {
    need(vectors.tool === tool.slug, 'vector file "tool" must equal slug');
    need(Array.isArray(vectors.cases) && vectors.cases.length > 0 && vectors.cases.every((c) => c.name && 'input' in c && 'expected' in c), 'vector cases need name, input, expected');
  } else {
    need(false, 'missing vector file');
  }
  return e;
}
