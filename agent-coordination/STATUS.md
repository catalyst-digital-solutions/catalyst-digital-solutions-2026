# STATUS — Remove live pricing page and Super J / trades connections

## Branch
`cursor/remove-pricing-superj-da65` off `main` — **do not merge to `main` / prod without Mario OK**

- [x] Pricing source retained in `_archived/pricing/` with restore notes
- [x] Live `/pricing` route removed; nav, footer, CTAs, and in-page `/pricing` links removed
- [x] `next.config.ts` sends `X-Robots-Tag: noindex, nofollow` for `/pricing`, `/trades`, and `/getbranded` (and subpaths)
- [x] `/trades`, `/getbranded` rewrite (`src/proxy.ts`), Brand Starter API, Super J assets, and main-site campaign links archived or removed
- [x] `getbranded.catalyst-digital-solutions.com` and `https://superjrefrigeration.com` left untouched (separate Vercel projects)
- [x] `terms/` and `start/` left untouched
- [x] `npm test` 17/17 and `npm run build` green; `/pricing`, `/trades`, `/getbranded` return 404 + noindex
- [ ] Merge → main + prod (Mario explicit OK only)

**Last updated:** 2026-12-21 by CG — pricing archived; Super J / trades disconnected from this site.

---

# STATUS — Atara Growth Retainer reference page

## Branch
`cursor/atara-growth-retainer-d584` off `main`. Mario approved production on 2026-11-30.

- [x] Read-only `/atara/growth-retainer` in `terms/` (verbatim agreement, no signature form or checkout)
- [x] Top note: signed copy is handled through Zoho Sign
- [x] noindex/nofollow metadata; existing `X-Robots-Tag` already covers this path
- [x] Not linked from the terms index, `/atara`, or a sitemap
- [x] Existing `/atara` website agreement unchanged
- [x] `npm run lint` and `npm run build` in `terms/` green
- [x] Preview checked on desktop and mobile; `X-Robots-Tag: noindex, nofollow` and the robots meta tag are present
- [ ] Merge to `main` after the coordination conflict with #14 is resolved

**Last updated:** 2026-11-30 by CG.

---

# STATUS — Contact form spam gate

## Branch
`cursor/contact-form-spam-8378` off `main` — **do not merge to `main` / prod without Mario OK**

- [x] `/api/contact` rejects http(s) links in free-text fields other than Website URL
- [x] `/api/contact` rejects NANP 555 area codes and 555 exchanges (including 202-555-1073)
- [x] Cloudflare Turnstile widget on `/contact`; siteverify runs before email and before `notifySignal()`
- [x] Production with `TURNSTILE_SECRET_KEY` unset fails closed (no Signal lead)
- [x] Honeypot kept
- [x] Tests cover the Nov 28 Maria Demo payload, Turnstile failure, and a valid notify
- [ ] Mario: set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` on Vercel (Production and Preview)
- [ ] Mario: Turnstile hostnames — `catalyst-digital-solutions.com` and `catalyst-digital.solutions`. Add a specific preview hostname if that preview should accept the widget. Do not add `vercel.app`.
- [ ] Merge → main + prod (Mario explicit OK only)

**Blockers:** Turnstile env vars are unset until Mario adds them. Until then production rejects contact submits and does not page Signal.
**Last updated:** 2026-11-30 by CG — contact spam gate on the branch only.

---

# STATUS — Catalyst Signal form webhook

## Branch
`cursor/signal-form-webhook-7b58` off `main` — **do not merge to `main` / prod without Mario OK**

- [x] `/contact` → `POST /api/contact` also notifies Signal after a valid submission
- [x] `/trades/start` → `POST /api/brand-starter` also notifies Signal after a valid intake
- [x] Existing Resend / `CONTACT_WEBHOOK_URL` / Twilio / Supabase behavior unchanged
- [x] Skip when `SIGNAL_WEBHOOK_URL` or `SIGNAL_WEBHOOK_SECRET` is unset
- [x] 4s timeout; Signal errors logged only
- [x] `npm test` and `npm run build` green
- [ ] Mario: set `SIGNAL_WEBHOOK_URL` and `SIGNAL_WEBHOOK_SECRET` on Vercel (not set from this change)
- [ ] Merge → main + prod (Mario explicit OK only)

**Blockers:** Cal.com booking links are not site forms, so they do not raise a Signal alarm. Env vars are unset until Mario adds them.
**Last updated:** 2026-11-26 by CG — Signal webhook on the branch only.

---

# STATUS — Atara private checkout (active)

Living checklist. **CG updates the boxes** as work lands.

## Branch
`cursor/atara-kickoff-success-b4cb` off `main` — **do not merge to `main` / prod without Mario OK**

## Isolated start app
- [x] Separate Next.js app in `start/` (not wired into the main site)
- [x] `/atara` checkout page + `/` → `/atara`
- [x] Intro splash on every load (no persisted skip)
- [x] Stripe buttons gated on checkbox + env URLs
- [x] noindex/nofollow metadata + `X-Robots-Tag` + robots.txt disallow all
- [x] Typecheck / lint / production build for `start/`
- [x] Playwright visual QA
- [x] Splash: last-frame video hold (no PNG swap on natural end); overlay fade 800ms via transition + rAF
- [x] `/atara/success` — $4k kickoff thank-you (design port)
- [x] `/atara/success/full` — $8k paid-in-full thank-you (design port)
- [x] `/atara/success/processing` — waiting state (does not imply success)
- [x] `/atara/success/incomplete` — payment not completed / could not confirm
- [ ] Mario: create Vercel project (Root Directory = `start`) and attach `start.catalyst-digital-solutions.com`
- [ ] Mario: set `NEXT_PUBLIC_ATARA_STRIPE_KICKOFF_URL` and `NEXT_PUBLIC_ATARA_STRIPE_FULL_URL`
- [ ] Mario: set Stripe after-payment / webhook-driven redirects:
  - Kickoff → `https://start.catalyst-digital-solutions.com/atara/success`
  - Paid in full → `https://start.catalyst-digital-solutions.com/atara/success/full`
  - Processing → `https://start.catalyst-digital-solutions.com/atara/success/processing`
  - Incomplete → `https://start.catalyst-digital-solutions.com/atara/success/incomplete`

**Blockers:** Stripe Payment Link env vars unset until Mario provides them (buttons disable gracefully).
**Last updated:** 2026-10-07 by CG — kickoff + paid-in-full success pages; not merged.

---

# STATUS — Atara client agreement (active)

Living checklist. **CG updates the boxes** as work lands.

## Branch
`cursor/atara-secondary-market-copy-4abd` off `main` — **do not merge to `main` / prod without Mario OK**

## Isolated terms app
- [x] Separate Next.js app in `terms/` (not wired into the main site)
- [x] `/atara` agreement page with reusable components + `terms/src/content/atara.tsx`
- [x] noindex/nofollow metadata + `X-Robots-Tag` + robots.txt disallow all
- [x] Typecheck / lint / production build for `terms/`
- [x] Responsive + print artifacts
- [x] Confirm main site still builds (same 24 routes; no `/atara` on the marketing site)
- [x] PR #2 merged; PostCSS/root fix shipped in #3
- [x] PR #4 (ready, not merged): Eastvale bullet → secondary expansion market; redundant acceptance panel removed
- [x] Vercel project `catalyst-terms` exists (Root Directory = `terms`)
- [ ] Mario: attach `terms.catalyst-digital-solutions.com` if not already live
- [ ] Mario: set `NEXT_PUBLIC_ATARA_CHECKOUT_URL` when the private checkout exists

**Blockers:** checkout URL env unset until Mario provides it (button disables gracefully).
**Last updated:** 2026-10-06 by CG — PR #4 copy follow-ups; not merged.

---

# STATUS — getbranded Brand Starter v5 (active)

Living checklist. **CG updates the boxes** as work lands.

## Branch
`feature/getbranded-brand-starter-v5` off `main` — **do not merge to `main` / prod without Mario OK**

## v5
- [x] Feature branch created; PRD copied to `agent-coordination/PRD-getbranded-brand-starter-v5.md`
- [x] Stripe live: $500 public + $3,500 / $1,750 private Payment Links
- [x] Landing rewrite (hero $500, three-quotes hook, What $500 Gets You, package reveal, scarcity)
- [x] `/start` intake + Cal embed + `proxy.ts` rewrite
- [x] Terms Schedule B (Brand Starter)
- [x] `npm run build` green
- [ ] Mario: confirm ToS checkbox on the $500 Stripe link
- [ ] Mario: add `STRIPE_SECRET_KEY` (+ optional Supabase/Twilio) before first real $500
- [ ] Preview deploy (not production)
- [ ] Merge → main + prod (Mario explicit OK only)

**Blockers:** Supabase table/bucket and Twilio SMS are env-gated; intake still emails via Resend without them.
**Last updated:** 2026-08-19 by CG — Brand Starter v5 on feature branch only.

---

# STATUS — v4 design port (parked)

Living checklist. **CG updates the boxes** as work lands.

## Branch
`redesign/v4-design-port` — **do not merge to `main` / prod without Mario OK**

## Port
- [x] Assets synced from `_design-export-2026-07-30/` → `public/assets/`
- [x] Nav (Automation pattern) + Footer (`info@`)
- [x] Homepage v4
- [x] Services hub + 7 service pages (short live slugs)
- [x] Quick Wins, Pricing, About
- [x] Contact (existing API + consent; v4 padding/email)
- [x] `npm run build` green
- [x] Preview deploy: https://catalyst-digital-solutions-2026-otyu6mfjh.vercel.app
- [ ] Visual QA @ 1440 / 1040 / **900** / 600
- [ ] Mario fills Quick Wins credit `[X]%` / `[Y]` days
- [ ] Commit on branch (when Mario asks)
- [ ] Merge → main + prod (Mario explicit OK only)

**Blockers:** _(none for build)_  
**Last updated:** 2026-08-11 by CG — Testimonials live on `main` (`035481a`). Coverflow parked on `wip/presence-coverflow` (`c605c7a`).

---

# Archive — Resend email delivery PRD (complete 2026-07-15)

- [x] **T1–T5** Resend + contact API + merge/deploy — done 2026-07-15
