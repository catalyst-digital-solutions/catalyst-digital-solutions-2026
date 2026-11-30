# 021 — Contact form spam no longer pages Signal

Branch `cursor/contact-form-spam-8378`. Not merged. No production deploy.

On Nov 28 a `/contact` submit (Maria Demo, `elmercornett15@gmail.com`, `(202) 555-1073`, links to `https://vicecitybet.net` in the company and message) became a Catalyst Signal lead. Signal's Website leads rule is unchanged.

`POST /api/contact` still keeps the honeypot. Before Resend, `CONTACT_WEBHOOK_URL`, or `notifySignal()` it now rejects:

- http(s) links in free-text fields other than the Website URL field
- North American numbers with area code 555 or exchange 555
- a missing or failed Cloudflare Turnstile token

A rejection is a normal 422 (or 503 when the Turnstile secret is unset in production). Nothing is emailed and Signal is not called. A valid submit still notifies Signal after siteverify succeeds.

Vercel env, Production and Preview (do not commit values):

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- `TURNSTILE_SECRET_KEY`

Turnstile hostnames: `catalyst-digital-solutions.com` (covers www and its subdomains) and `catalyst-digital.solutions`. No `*` wildcard. Do not add `vercel.app`. Add a specific preview hostname when that preview should accept the widget.

Until those vars are set, production fails closed and will not page Signal for `/contact`. `/api/brand-starter` is unchanged.
