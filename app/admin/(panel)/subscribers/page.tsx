// app/admin/(panel)/subscribers/page.tsx — email sign-ups and the welcome offer
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getWelcomeOffer } from "@/lib/welcome";
import { saveWelcomeOffer } from "./actions";

export const metadata = { title: "Email sign-ups · Admin · Nova Edge" };

export default async function AdminSubscribers({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const supabase = await createClient();
  const [offer, { data, count }] = await Promise.all([
    getWelcomeOffer(),
    supabase.from("subscribers").select("email, code, created_at, unsubscribed", { count: "exact" }).order("created_at", { ascending: false }).limit(200),
  ]);
  const rows = data ?? [];
  return (
    <>
      <div className="ad-head">
        <div>
          <h1>Email sign-ups</h1>
          <p>People who left their email on the store. Each gets a single-use welcome code that only works on a first order.</p>
        </div>
        <Link href="/admin/subscribers/export" className="btn btn-ghost">Download list (CSV)</Link>
      </div>
      {sp.saved && <p className="form-ok" role="status">Saved.</p>}
      {sp.error && <p className="form-error" role="alert">{sp.error}</p>}

      <form action={saveWelcomeOffer} className="ad-form">
        <h2>Welcome offer</h2>
        <label className="option-row"><input type="checkbox" name="enabled" defaultChecked={offer.enabled} /> <span>Show the sign-up box and give a welcome code</span></label>
        <div className="option-row">
          <label className="field-group">
            <span className="panel-label">Percent off the first order</span>
            <input className="field" type="number" name="percent" min={1} max={90} defaultValue={offer.percent} style={{ width: "110px" }} />
          </label>
          <label className="field-group">
            <span className="panel-label">Limit to the first … sign-ups (0 = no limit)</span>
            <input className="field" type="number" name="max_signups" min={0} defaultValue={offer.max_signups} style={{ width: "130px" }} />
          </label>
        </div>
        <p className="muted">Changing the percent only affects new sign-ups. People who already have a code keep theirs. Update the sign-up wording in Edit store text if it mentions the percent.</p>
        <div className="ad-actions"><button type="submit" className="btn">Save</button></div>
      </form>

      <h2 style={{ marginTop: "2rem" }}>Sign-ups ({count ?? rows.length})</h2>
      {rows.length === 0 ? (
        <p className="empty-state">No sign-ups yet.</p>
      ) : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Email</th><th>Welcome code</th><th>Joined</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email}>
                  <td>{r.email} {r.unsubscribed && <span className="ad-badge">unsubscribed</span>}</td>
                  <td>{r.code ?? "none"}</td>
                  <td>{new Date(r.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
