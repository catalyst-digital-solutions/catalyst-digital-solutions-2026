# Archived Super J / getbranded / trades campaign

This folder keeps the former `/trades` (getbranded) funnel that lived in this repo. It is **not routed** on catalyst-digital-solutions.com.

`getbranded.catalyst-digital-solutions.com` and `https://superjrefrigeration.com` are separate Vercel projects and were not changed.

## What was removed from this site

- Routes: `src/app/trades/` (`/trades`, `/trades/start`, `/trades/terms`, `/trades/thank-you`)
- Host rewrite: `src/proxy.ts` (rewrote `getbranded.catalyst-digital-solutions.com` onto `/trades`)
- Intake API: `src/app/api/brand-starter/`
- UI: `src/components/trades/`
- Config: `src/config/slots.ts`, `src/config/payment-links.ts`
- Public assets: `public/assets/trades/` (including Super J gallery files)
- Main-site nav “Branding/Website Special!” links to `/trades`
- PostHog `getbranded_pageview` capture in `AnalyticsProvider`
- `/trades` CSS previously in `src/app/globals.css` (copied here as `trades.css`)

## Restore notes

Put the files back at their original paths, restore `src/proxy.ts` if this project should serve the getbranded host again, and re-add the nav links only if the campaign should be connected to the main site.
