"use client";

import { useMutation } from "convex/react";
import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { convexConfigured } from "@/components/providers/convex";
import { useI18n } from "@/components/providers/i18n";
import { cn } from "@/lib/utils";

function Form({ compact, submit }: { compact?: boolean; submit: (email: string) => Promise<unknown> }) {
  const { dict } = useI18n();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "error">("idle");
  return (
    <form
      className={cn("mt-4", !compact && "mt-8")}
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        try {
          await submit(email);
          setState("ok");
        } catch {
          setState("error");
        }
      }}
    >
      {state === "ok" ? (
        <p className="flex items-center gap-2 text-sm font-medium" role="status">
          <Check className="h-4 w-4 text-champagne" /> {dict.home.newsletterOk}
        </p>
      ) : (
        <div className={cn("flex border-b", compact ? "border-ivory/30" : "border-forest/40")}>
          <label htmlFor={compact ? "nl-compact" : "nl-main"} className="sr-only">
            {dict.home.newsletterPlaceholder}
          </label>
          <input
            id={compact ? "nl-compact" : "nl-main"}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.home.newsletterPlaceholder}
            className={cn("h-12 min-w-0 flex-1 bg-transparent text-[0.95rem] focus:outline-none", compact ? "placeholder:text-ivory/40" : "placeholder:text-ink-500/60")}
            aria-invalid={state === "error"}
          />
          <button type="submit" disabled={state === "busy"} className="inline-flex items-center gap-2 px-1 text-sm font-semibold" aria-label={dict.home.newsletterCta}>
            {!compact && dict.home.newsletterCta}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      )}
      {state === "error" && <p className="mt-2 text-xs text-danger" role="alert">{dict.common.error}</p>}
      {!compact && state !== "ok" && <p className="mt-3 text-xs text-ink-500">{dict.home.newsletterConsent}</p>}
    </form>
  );
}

function ConnectedForm({ compact }: { compact?: boolean }) {
  const { locale } = useI18n();
  const signup = useMutation(api.orders.newsletterSignup);
  return <Form compact={compact} submit={(email) => signup({ email, locale })} />;
}

export function NewsletterForm({ compact }: { compact?: boolean }) {
  if (!convexConfigured) return <Form compact={compact} submit={async () => undefined} />;
  return <ConnectedForm compact={compact} />;
}
