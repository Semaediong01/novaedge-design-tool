import { requireAdmin } from "@/lib/auth";
import PageForm from "../PageForm";

export const metadata = { title: "New page · Admin · Nova Edge" };

export default async function NewPage({ searchParams }: { searchParams: Promise<{ kind?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const kind = sp.kind === "post" ? "post" : "page";
  return (
    <>
      <div className="ad-head"><h1>{kind === "post" ? "New blog post" : "New page"}</h1></div>
      {sp.error && <p className="form-error" role="alert">{sp.error}</p>}
      <PageForm initial={{ kind, title: "", slug: "", excerpt: "", body: "", cover_url: null, published: false, show_in_footer: false }} />
    </>
  );
}
