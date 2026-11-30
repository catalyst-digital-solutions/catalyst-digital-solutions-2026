/**
 * Server-side Cloudflare Turnstile check for the public contact form.
 *
 * Env (Vercel + local .env.local only — never commit values):
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY  widget site key, exposed to the browser
 *   TURNSTILE_SECRET_KEY            server-only secret for siteverify
 *
 * When the secret is unset and NODE_ENV is production (Vercel production and
 * preview builds), verification fails closed: the caller must not email or
 * notify Catalyst Signal. Local `next dev` skips the check when the secret
 * is unset so the form can be tried without Cloudflare credentials.
 */

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5_000;

export const TURNSTILE_FAILED_ERROR = "Please complete the verification and try again.";
export const TURNSTILE_UNAVAILABLE_ERROR =
  "This form is temporarily unavailable. Please call or email us.";

export type TurnstileVerdict =
  | { ok: true }
  | { ok: false; status: number; error: string };

function secret(): string {
  return process.env.TURNSTILE_SECRET_KEY?.trim() ?? "";
}

export function turnstileConfigured(): boolean {
  return secret() !== "";
}

/** First public client IP, when the header looks like an IP. */
export function clientIp(request: Request): string | undefined {
  const raw =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    "";
  const ip = raw.trim();
  if (!ip || ip.length > 64) return undefined;
  if (!/^[0-9a-fA-F:.]+$/.test(ip)) return undefined;
  return ip;
}

export async function verifyTurnstile(token: unknown, remoteIp?: string): Promise<TurnstileVerdict> {
  const key = secret();
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      console.error("[contact] TURNSTILE_SECRET_KEY is unset — rejecting submission");
      return { ok: false, status: 503, error: TURNSTILE_UNAVAILABLE_ERROR };
    }
    return { ok: true };
  }

  const response = typeof token === "string" ? token.trim() : "";
  if (!response || response.length > 2048) {
    return { ok: false, status: 422, error: TURNSTILE_FAILED_ERROR };
  }

  const params = new URLSearchParams({ secret: key, response });
  if (remoteIp) params.set("remoteip", remoteIp);

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    if (!res.ok || data?.success !== true) {
      return { ok: false, status: 422, error: TURNSTILE_FAILED_ERROR };
    }
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[contact] turnstile verification failed: ${message}`);
    return { ok: false, status: 422, error: TURNSTILE_FAILED_ERROR };
  }
}
