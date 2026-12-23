# Tool spec format

Each tool has `tools-spec/tools/<slug>.json` and test vectors in `tools-spec/vectors/<slug>.json`.

## Tool file fields
| Field | Rule |
|-------|------|
| `slug` | lowercase letters, digits, hyphens; must equal the filename |
| `name` | display name |
| `category` | one of: text, calculators, converters, dates, images, developer, other |
| `title` | SEO title, 30-60 characters |
| `description` | meta description, 70-160 characters |
| `status` | `draft` or `published` |
| `faq` | list of `{q, a}`; published tools need at least 3 |
| `sections` | optional educational article sections, each with a heading and non-empty paragraphs, translated when the tool has translated help |
| `related` | slugs of other tools; must exist |
| `platforms` | subset of `web`, `android`, `ios` |

## Vector file
```json
{ "tool": "<slug>", "cases": [ { "name": "...", "input": {}, "expected": {} } ] }
```
Published tools need at least 5 cases. Web and mobile implementations must produce `expected` for every `input`.
