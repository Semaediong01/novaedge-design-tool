// lib/welcome.ts — the welcome offer given for signing up with an email (set in Admin -> Email sign-ups)
import { createClient } from "@/lib/supabase/server";

export type WelcomeOffer = { enabled: boolean; percent: number; max_signups: number };
export const DEFAULT_WELCOME: WelcomeOffer = { enabled: true, percent: 10, max_signups: 0 };

export async function getWelcomeOffer(): Promise<WelcomeOffer> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("value").eq("key", "welcome_offer").maybeSingle();
    const v = (data?.value ?? {}) as Partial<WelcomeOffer>;
    const percent = Number(v.percent);
    const max = Number(v.max_signups);
    return {
      enabled: v.enabled !== false,
      percent: Number.isFinite(percent) && percent > 0 && percent <= 100 ? percent : DEFAULT_WELCOME.percent,
      max_signups: Number.isFinite(max) && max > 0 ? Math.floor(max) : 0,
    };
  } catch {
    return DEFAULT_WELCOME;
  }
}
