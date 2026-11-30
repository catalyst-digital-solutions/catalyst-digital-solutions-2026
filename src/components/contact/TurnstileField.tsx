"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

/** Public site key. Empty in local dev until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

function turnstileApi(): TurnstileApi | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as Window & { turnstile?: TurnstileApi }).turnstile;
}

export function TurnstileField({
  resetSignal,
  onToken,
}: {
  resetSignal: number;
  onToken: (token: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (resetSignal === 0 || !widgetId.current) return;
    turnstileApi()?.reset(widgetId.current);
    onTokenRef.current("");
  }, [resetSignal]);

  useEffect(() => {
    return () => {
      if (!widgetId.current) return;
      turnstileApi()?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div style={{ marginTop: "18px", minHeight: "70px" }}>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => {
          const host = hostRef.current;
          const api = turnstileApi();
          if (!host || !api || widgetId.current) return;
          widgetId.current = api.render(host, {
            sitekey: TURNSTILE_SITE_KEY,
            theme: "dark",
            appearance: "always",
            callback: (token: string) => onTokenRef.current(token),
            "expired-callback": () => onTokenRef.current(""),
            "error-callback": () => onTokenRef.current(""),
          });
        }}
      />
      <div ref={hostRef} />
    </div>
  );
}
