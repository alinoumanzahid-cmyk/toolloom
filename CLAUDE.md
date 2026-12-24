# CLAUDE.md: working agreement for this repo

Business: ad-supported utility tools. Web first (Next.js on Vercel + AdSense), Flutter apps (AdMob) later. The owner is not a programmer: explain decisions plainly, say which actions need them.

## Rules
- Work milestone by milestone (see `docs/roadmap.md`). Do not skip tests. Keep the repo deployable.
- For existing and new finance calculators, follow `docs/finance-calculator-quality.md`: benchmark essential use cases, verify maths and assumptions, and deliver useful breakdowns and 15-language interfaces.
- All user files are processed on-device. Never upload user images or add a server for processing.
- No new dependency without a clear need. No invented credentials. Never put secrets in frontend code.
- Never use production ad IDs in development. Never claim AdSense/AdMob approval before Google grants it.
- Do not claim certifications or features the product does not have.
- External accounts, payments, publishing, production credentials, irreversible actions: ask the owner first.
- Update README, this file and `docs/` whenever behaviour or structure changes. Commit at meaningful milestones.

## Layout
- Category sections are defined in `web/src/lib/category-sections.ts`. Assign new tools to a section and localize any new section labels.
- `tools-spec/tools/<slug>.json`: tool metadata and page content (single source). `tools-spec/vectors/<slug>.json`: shared test vectors.
- `web/src/generated/tools.json` is generated from tools-spec: run `node scripts/sync-specs.mjs` after editing a tool spec (CI checks it).
- `web/src/lib/image/*`, `lib/calc/*`, `lib/text/*`: pure logic (tested against shared vectors). `web/src/components/image/*`: UI. Pages live in `web/src/app/<slug>/page.tsx`.

## Adding a tool
1. Add spec + vectors in `tools-spec`, run `npm run spec:validate` then sync.
2. Put pure logic in `web/src/lib`, test it against the vectors in `web/tests/vectors.test.ts`.
3. Add the component and a `page.tsx` using `ToolPage` and `toolMetadata`. Add E2E tests.
4. Original, useful page content only (how to, benefits, examples, 3+ FAQs). No thin pages.

## Commands
Root: `npm run spec:validate`, `npm test`. In `web/`: `npm run dev|build|lint|typecheck|test|e2e`.
Definition of done: lint, typecheck, unit tests, E2E and a production build all pass.
