# URL Shortener: switching it on

The code is built and tested but the tool is hidden (its spec `tools-spec/tools/url-shortener.json` has `"status": "draft"`, so the page shows 404 and it is not in the tool list or sitemap).

## Steps (owner)
1. In Vercel, open the project, go to **Storage**, choose **Upstash Redis** (free plan) from the marketplace and connect it to the project (all environments).
   This adds the variables `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`). The code reads either pair. Never paste these values in chat or commit them.
2. Redeploy.
3. Set the real contact email, business name and country in `web/src/lib/site.ts` (the privacy policy and the Report form rely on a working contact route).
4. Ask Claude to publish the tool: set `"status": "published"`, update the tool count in tests, and push.

## How it works
- `POST /api/shorten` checks the link (`lib/shortener/validate.ts`), limits each connection to 20 links an hour and the whole site to 5,000 a day, and stores `s:<code>` -> link.
- `GET /s/<code>` redirects (302, never cached, `noindex`). Switched-off links answer 410.
- `POST /api/report-link`: three reports from three different connections switch a link off (`off:<code>`). Reports are kept in the `reports` list (newest 1,000).
- IP addresses are stored only as one-way hashes, with an expiry.
- Owner actions in the Upstash console: `GET reports` / `LRANGE reports 0 50` to review, `SET off:<code> 1` to switch a link off, `DEL off:<code>` to restore it, `DEL s:<code>` to delete it.

## Not done on purpose
No custom aliases, link editing, click tracking or accounts (each adds abuse or privacy cost). Possible later additions: Google Safe Browsing check of targets (needs an API key, owner approval), link expiry.
