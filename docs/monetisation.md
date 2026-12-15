# Monetisation (AdSense) guide

Ads are OFF by default. Nothing from Google loads, no ad space is reserved, `/ads.txt` returns 404.

## Order of work (do not skip)
1. Real domain connected, contact email / operator / country filled in (`npm run launch-check` passes).
2. Search Console set up, site has real content (it does: 2 tools, how-to, FAQ) and has been live for a while.
3. Apply for AdSense with the domain. Wait for Google's approval. Never claim approval before it arrives.
4. In AdSense: create the account's **Privacy & messaging** consent message (Google-certified CMP) for the UK/EEA and enable it. Create one responsive display ad unit and note its numeric slot ID.
5. In Vercel -> Settings -> Environment Variables set:
   - `NEXT_PUBLIC_ADSENSE_CLIENT` = `ca-pub-XXXXXXXXXXXXXXXX`
   - `NEXT_PUBLIC_ADSENSE_SLOT_TOOL` = the numeric slot ID
   - `NEXT_PUBLIC_ADS_ENABLED` = `true`
   then redeploy. Remove `ADS_ENABLED` (or set `false`) to switch ads off again.
6. After the first redeploy, check on the live site: ad loads (may take hours/days after approval), no console errors, consent message appears for EEA/UK visitors (use a VPN or Google's preview), tools still work, no layout jump.

## What the code does
- `src/lib/ads.ts`: reads and validates the variables. Invalid ID = ads stay off.
- `AdSenseScript` loads Google's script once. `AdSlot` renders one labelled, responsive unit under the tool with reserved height (no layout shift). Ad failures are swallowed so tools never break.
- `/ads.txt` is generated from the client ID.
- `next.config.ts` adds the Google hosts to the CSP only when ads are on. **These hosts must be re-verified with real ads after approval**; Google changes them from time to time. If ads are blocked, check the browser console for "Content Security Policy" errors and add the named host.
- The privacy policy automatically mentions AdSense when ads are on. Have it reviewed.
- Never use a production ID in local development. Leave the variables unset locally.

## Policy reminders
No clicking own ads, no encouraging clicks, no ads that look like buttons or sit between controls and results, no more than the policy allows per page, ads must be labelled. Re-read the current AdSense Program Policies before applying.

## Not done yet
- Google Analytics 4 (needs a measurement ID and consent gating) is not added.
- A "privacy settings" link to reopen the consent message: add when the CMP is configured.
