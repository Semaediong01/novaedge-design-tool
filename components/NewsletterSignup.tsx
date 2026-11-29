// components/NewsletterSignup.tsx — email sign-up box (the welcome code appears right after signing up)
"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/app/(store)/subscribe/actions";

export default function NewsletterSignup({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { ok: false, message: "" });
  return (
    <form action={action} className={`signup-form signup-${tone}`}>
      <div className="signup-row">
        <label className="sr-only" htmlFor={`signup-email-${tone}`}>Email address</label>
        <input id={`signup-email-${tone}`} className="field" type="email" name="email" placeholder="Your email" autoComplete="email" required maxLength={120} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp-field" />
        <button type="submit" className="btn" disabled={pending}>{pending ? "Signing up…" : "Sign me up"}</button>
      </div>
      {state.message && (
        <p className={state.ok ? "signup-ok" : "signup-err"} role="status">
          {state.message} {state.code && <strong className="signup-code">{state.code}</strong>}
        </p>
      )}
    </form>
  );
}
