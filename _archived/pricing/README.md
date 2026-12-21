# Archived pricing page

This folder keeps the Catalyst Digital Solutions pricing page source so it can be referenced or restored later. It is **not routed** and is **not served** on catalyst-digital-solutions.com.

## What was removed from the live site

- App route: `src/app/(site)/pricing/page.tsx` (was `/pricing`)
- Page body: `src/components/v4/PricingV4.tsx`
- Unused FAQ helper: `src/components/pricing/PricingFAQ.tsx`

Nav, footer, CTAs, and in-page links to `/pricing` were removed from the live site. `/pricing` now 404s. `next.config.ts` sends `X-Robots-Tag: noindex, nofollow` for `/pricing` and `/pricing/:path*`. There was no sitemap or `robots.txt` entry for this route.

## Restore notes

1. Move `page.tsx` back to `src/app/(site)/pricing/page.tsx`.
2. Move `PricingV4.tsx` back to `src/components/v4/PricingV4.tsx`.
3. Re-add nav/footer/CTA links if the page should be public again.
4. Remove the `/pricing` `X-Robots-Tag` headers from `next.config.ts`.
