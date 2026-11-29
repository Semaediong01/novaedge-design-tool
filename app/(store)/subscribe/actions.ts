// app/(store)/subscribe/actions.ts — sign up with an email and get a welcome code
"use server";

import { createServiceClient } from "@/lib/supabase/admin";
import { getWelcomeOffer } from "@/lib/welcome";

export type SubscribeState = { ok: boolean; message: string; code?: string };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I so codes are easy to read out

function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "WELCOME-" + [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
}

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Thanks!" }; // hidden field: only bots fill it
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 120);
  if (!EMAIL_RE.test(email)) return { ok: false, message: "That email doesn't look right. Check it and try again." };

  try {
    const db = createServiceClient();
    const offer = await getWelcomeOffer();

    const { data: existing } = await db.from("subscribers").select("id, code, unsubscribed").ilike("email", email).maybeSingle();
    if (existing) {
      if (existing.unsubscribed) await db.from("subscribers").update({ unsubscribed: false }).eq("id", existing.id);
      return existing.code
        ? { ok: true, message: "You're already on the list. Here's your welcome code again:", code: existing.code }
        : { ok: true, message: "You're already on the list. Thank you!" };
    }

    let code: string | null = null;
    if (offer.enabled) {
      const { count } = await db.from("subscribers").select("id", { count: "exact", head: true }).not("code", "is", null);
      if (offer.max_signups === 0 || (count ?? 0) < offer.max_signups) {
        for (let attempt = 0; attempt < 4 && !code; attempt++) {
          const candidate = makeCode();
          const { error } = await db.from("discounts").insert({
            code: candidate,
            description: "Welcome offer (email sign-up)",
            type: "percent",
            value: offer.percent,
            min_order: 0,
            usage_limit: 1,
            first_order_only: true,
            active: true,
          });
          if (!error) code = candidate;
        }
      }
    }
    const { error: subErr } = await db.from("subscribers").insert({ email, code, source: "site" });
    if (subErr) {
      if (code) await db.from("discounts").delete().eq("code", code); // don't leave an unused code behind
      return { ok: false, message: "Couldn't sign you up right now. Try again in a moment." };
    }
    return code
      ? { ok: true, message: `You're in! Use this code at checkout for ${offer.percent}% off your first order:`, code }
      : { ok: true, message: "You're on the list. Thank you!" };
  } catch {
    return { ok: false, message: "Couldn't sign you up right now. Try again in a moment." };
  }
}
