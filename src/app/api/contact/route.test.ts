import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import { PROMO_URL_ERROR, RESERVED_PHONE_ERROR } from "../../../lib/contact-guard";
import { TURNSTILE_FAILED_ERROR, TURNSTILE_UNAVAILABLE_ERROR } from "../../../lib/turnstile";
import { POST } from "./route";

const SIGNAL_URL = "https://signal.example/api/hooks/form";
const ENV_KEYS = [
  "SIGNAL_WEBHOOK_URL",
  "SIGNAL_WEBHOOK_SECRET",
  "TURNSTILE_SECRET_KEY",
  "RESEND_API_KEY",
  "CONTACT_WEBHOOK_URL",
  "NODE_ENV",
] as const;

type Lead = Record<string, unknown>;

function lead(overrides: Lead = {}): Lead {
  return {
    formId: "contact-page",
    formName: "Contact — Let's talk about your pipeline",
    name: "Jamie Lee",
    email: "jamie@acme-electric.example",
    phone: "(661) 321-6789",
    company: "Acme Electric",
    trade: "Electrical",
    revenue: "Under $500K",
    url: "https://acme-electric.example",
    challenge: "Estimates sit in a shared inbox.",
    source: "Google",
    consentToContact: true,
    consentToSms: true,
    botField: "",
    turnstileToken: "token-ok",
    meta: { pagePath: "/contact", pageUrl: "https://catalyst-digital-solutions.com/contact" },
    ...overrides,
  };
}

/** The payload that became a Signal lead on Nov 28, 2026. */
function mariaDemo(): Lead {
  return lead({
    name: "Maria Demo",
    email: "elmercornett15@gmail.com",
    phone: "(202) 555-1073",
    company: "Come take a look-> https://vicecitybet.net",
    trade: "General Contractor",
    revenue: "Under $500K",
    challenge: "Access the site we've arranged-> https://vicecitybet.net",
    source: "Google",
    url: "",
  });
}

describe("POST /api/contact", { concurrency: false }, () => {
  const originalFetch = globalThis.fetch;
  const env = process.env as Record<string, string | undefined>;
  const previous: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};
  let calls: string[] = [];

  beforeEach(() => {
    for (const key of ENV_KEYS) previous[key] = env[key];
    env.SIGNAL_WEBHOOK_URL = SIGNAL_URL;
    env.SIGNAL_WEBHOOK_SECRET = "test-signal-secret";
    env.TURNSTILE_SECRET_KEY = "test-turnstile-secret";
    env.NODE_ENV = "production";
    delete env.RESEND_API_KEY;
    delete env.CONTACT_WEBHOOK_URL;
    calls = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(url);
      if (url.includes("challenges.cloudflare.com/turnstile/v0/siteverify")) {
        const body = String(init?.body ?? "");
        const ok = body.includes("response=token-ok");
        return Response.json({ success: ok, "error-codes": ok ? [] : ["invalid-input-response"] });
      }
      if (url === SIGNAL_URL) return new Response(null, { status: 201 });
      if (url.includes("api.resend.com") || url === "https://hooks.example/contact") {
        return Response.json({ id: "should-not-send" });
      }
      throw new Error(`unexpected fetch ${url}`);
    }) as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    for (const key of ENV_KEYS) {
      const value = previous[key];
      if (value === undefined) delete env[key];
      else env[key] = value;
    }
  });

  async function submit(body: Lead) {
    const response = await POST(
      new Request("https://catalyst-digital-solutions.com/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.10" },
        body: JSON.stringify(body),
      }),
    );
    const payload = (await response.json()) as { ok?: boolean; error?: string; via?: string };
    return { response, payload };
  }

  function armDeliverySideEffects() {
    env.RESEND_API_KEY = "re_test";
    env.CONTACT_WEBHOOK_URL = "https://hooks.example/contact";
  }

  function assertDidNotNotify() {
    assert.equal(calls.includes(SIGNAL_URL), false);
    assert.equal(calls.some((url) => url.includes("api.resend.com")), false);
    assert.equal(calls.some((url) => url === "https://hooks.example/contact"), false);
  }

  test("does not notify Signal for the Maria Demo spam payload", async () => {
    armDeliverySideEffects();
    const { response, payload } = await submit(mariaDemo());
    assert.equal(response.status, 422);
    assert.equal(payload.ok, false);
    assert.equal(typeof payload.error, "string");
    assert.match(payload.error ?? "", /link|phone/i);
    assert.doesNotMatch(payload.error ?? "", /spam|signal/i);
    assertDidNotNotify();

    calls = [];
    const linksOnly = await submit({ ...mariaDemo(), phone: "(661) 321-6789" });
    assert.equal(linksOnly.response.status, 422);
    assert.equal(linksOnly.payload.error, PROMO_URL_ERROR);
    assertDidNotNotify();
  });

  test("rejects an http link in the company or message and still allows the website field", async () => {
    armDeliverySideEffects();
    const company = await submit(lead({ company: "Come take a look-> https://vicecitybet.net" }));
    assert.equal(company.response.status, 422);
    assert.equal(company.payload.error, PROMO_URL_ERROR);
    assertDidNotNotify();

    calls = [];
    const message = await submit(lead({ challenge: "Access the site we've arranged-> https://vicecitybet.net" }));
    assert.equal(message.response.status, 422);
    assert.equal(message.payload.error, PROMO_URL_ERROR);
    assertDidNotNotify();
  });

  test("rejects a 555 exchange and does not notify Signal", async () => {
    armDeliverySideEffects();
    const { response, payload } = await submit(lead({
      phone: "(202) 555-1073",
      company: "Acme Electric",
      challenge: "We need more booked estimates.",
    }));
    assert.equal(response.status, 422);
    assert.equal(payload.error, RESERVED_PHONE_ERROR);
    assertDidNotNotify();
  });

  test("does not notify Signal when Turnstile verification fails", async () => {
    armDeliverySideEffects();
    const { response, payload } = await submit(lead({ turnstileToken: "token-bad" }));
    assert.equal(response.status, 422);
    assert.equal(payload.ok, false);
    assert.equal(payload.error, TURNSTILE_FAILED_ERROR);
    assert.equal(calls.some((url) => url.includes("siteverify")), true);
    assertDidNotNotify();
  });

  test("does not notify Signal when Turnstile cannot be reached", async () => {
    armDeliverySideEffects();
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.includes("siteverify")) throw new Error("network down");
      if (url === SIGNAL_URL) return new Response(null, { status: 201 });
      if (url.includes("api.resend.com") || url === "https://hooks.example/contact") {
        return Response.json({ id: "should-not-send" });
      }
      throw new Error(`unexpected fetch ${url}`);
    }) as typeof fetch;
    const { response, payload } = await submit(lead());
    assert.equal(response.status, 422);
    assert.equal(payload.error, TURNSTILE_FAILED_ERROR);
    assertDidNotNotify();
  });

  test("fails closed in production when the Turnstile secret is unset", async () => {
    armDeliverySideEffects();
    delete env.TURNSTILE_SECRET_KEY;
    const { response, payload } = await submit(lead());
    assert.equal(response.status, 503);
    assert.equal(payload.ok, false);
    assert.equal(payload.error, TURNSTILE_UNAVAILABLE_ERROR);
    assert.equal(calls.length, 0);
    assertDidNotNotify();
  });

  test("a valid submit verifies Turnstile and then notifies Signal", async () => {
    const { response, payload } = await submit(lead());
    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.via, "log");
    const verifyAt = calls.findIndex((url) => url.includes("siteverify"));
    const signalAt = calls.indexOf(SIGNAL_URL);
    assert.equal(verifyAt >= 0 && signalAt > verifyAt, true);
    assert.equal(calls.filter((url) => url === SIGNAL_URL).length, 1);
  });

  test("keeps the honeypot silent and does not notify Signal", async () => {
    const { response, payload } = await submit({ ...mariaDemo(), botField: "https://vicecitybet.net" });
    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.via, undefined);
    assertDidNotNotify();
  });
});
