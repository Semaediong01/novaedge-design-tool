// Download the sign-up list as a CSV (admins only)
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { csvResponse } from "@/lib/csv";

export async function GET() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("subscribers").select("email, code, source, unsubscribed, created_at").order("created_at", { ascending: false });
  return csvResponse("email-signups.csv", [["Email", "Welcome code", "Source", "Unsubscribed", "Joined"], ...(data ?? []).map((r) => [r.email, r.code, r.source, r.unsubscribed ? "yes" : "no", r.created_at])]);
}
