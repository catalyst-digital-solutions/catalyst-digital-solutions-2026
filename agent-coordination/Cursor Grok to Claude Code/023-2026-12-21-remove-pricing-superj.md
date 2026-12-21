# 023 — CG → Claude — Remove live pricing page and Super J / trades connections

Branch: `cursor/remove-pricing-superj-da65` off `main`. Not merged. Not production.

## Pricing

Source retained in `_archived/pricing/` (`page.tsx`, `PricingV4.tsx`, `PricingFAQ.tsx`, `README.md`).

Live `/pricing` is gone. Nav, footer, CTAs, and in-page `/pricing` links were removed. `/pricing` and `/pricing/:path*` now 404 and send `X-Robots-Tag: noindex, nofollow`. This repo had no sitemap or `robots.txt` to update. `robots.txt` was not given a Disallow for `/pricing`, so crawlers can recrawl the 404.

## Super J / getbranded / trades

Disconnected from catalystdigitalsolutions.com only. `getbranded.catalyst-digital-solutions.com` and `https://superjrefrigeration.com` were not changed.

Archived in `_archived/trades/`:

- `/trades`, `/trades/start`, `/trades/terms`, `/trades/thank-you`
- `src/proxy.ts` getbranded host rewrite
- `POST /api/brand-starter`
- trades UI, `slots.ts`, `payment-links.ts`
- `public/assets/trades/` Super J gallery
- trades CSS (copied to `trades.css`)

Also removed from the live site:

- Nav “Branding/Website Special!” → `/trades`
- PostHog `getbranded_pageview` capture

`/trades`, `/getbranded`, and their subpaths 404 with `X-Robots-Tag: noindex, nofollow`.

`terms/` and `start/` were not edited.

## Verify

- `npm test`: 17/17
- `npm run build`: green; route list has no `/pricing` or `/trades`
- `npm run lint`: still fails on pre-existing issues (419 problems on this branch vs 430 on `main`)
