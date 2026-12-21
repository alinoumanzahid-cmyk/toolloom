# 0012 - Languages

Date: 2026-12-21. Status: accepted.

## Decision
ToolLoom is available in 15 languages: English, Spanish, Portuguese, French, German, Italian, Turkish, Russian, Indonesian, Hindi, Arabic, Urdu, Japanese, Korean and Simplified Chinese. Arabic and Urdu are shown right to left.

- **Addresses.** English has no prefix (`/pdf-merger`). Every other language has one (`/es/pdf-merger`). `/en/...` redirects to the unprefixed address. Each page lists every language with `hreflang` and a `x-default`, and the sitemap lists all of them (about 2,000 addresses).
- **Choosing a language.** `src/proxy.ts` runs before each page. A saved choice (cookie `NEXT_LOCALE`) wins. With no saved choice, a first-time visitor whose browser asks for another language is sent there once. Search-engine bots are never redirected. The cookie is written only when someone picks a language in the menu (writing it from page requests let background prefetches overwrite the choice).
- **Menu.** A visible language menu in the header. Each entry is a real link to the same page in that language.
- **What is translated (release 1).** Menus, buttons, banner, home page, category pages, every tool's name, page title, summary and privacy line. The tool itself and the how-to, benefits, examples and FAQ text stay in English, marked `lang="en"`, with a short note in the visitor's language. About, contact, privacy and terms are English only and are linked without a prefix.
- **Where the text lives.** `web/src/i18n/ui/<code>.json` (interface) and `web/src/i18n/tools/<code>.json` (tools). `web/src/i18n/source/tools-en.json` is the English source for translators. `node scripts/check-i18n.mjs` checks that nothing is missing and that placeholders survive.
- **Translation quality.** First drafts were written by AI and have not been reviewed by native speakers. Each language should get a native review.

## Consequences
- Adding a tool means adding its entry to all 14 files (the unit test fails until it is there) and regenerating the source file.
- Next.js `globalNotFound` (experimental) is on, because the root layout depends on the language segment.
