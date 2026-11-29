// app/admin/(panel)/subscribers/actions.ts — welcome offer settings and sign-up list
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logAction } from "@/lib/audit";

export async function saveWelcomeOffer(formData: FormData) {
  const user = await requireAdmin();
  const enabled = formData.get("enabled") === "on";
  const percent = Math.round(Number(formData.get("percent")));
  const max = Math.max(0, Math.floor(Number(formData.get("max_signups")) || 0));
  if (!Number.isFinite(percent) || percent < 1 || percent > 90) redirect("/admin/subscribers?error=" + encodeURIComponent("Enter a discount between 1 and 90 percent."));
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "welcome_offer", value: { enabled, percent, max_signups: max }, updated_at: new Date().toISOString() });
  if (error) redirect("/admin/subscribers?error=" + encodeURIComponent("Couldn't save. Try again."));
  await logAction(user, "welcome_offer.update", "site_settings", "welcome_offer", { enabled, percent, max });
  revalidatePath("/", "layout");
  redirect("/admin/subscribers?saved=1");
}
