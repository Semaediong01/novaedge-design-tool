// app/(store)/blog/page.tsx — the blog
import Link from "next/link";
import { listPublished } from "@/lib/pages";

export const metadata = { title: "Blog · Nova Edge" };

const dateOf = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) : "");

export default async function BlogIndex() {
  const posts = await listPublished("post");
  return (
    <main className="container section">
      <h1>Blog</h1>
      {posts.length === 0 ? (
        <p className="lede">Nothing here yet. Check back soon.</p>
      ) : (
        <div className="post-grid">
          {posts.map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`} className="post-card">
              <div className="post-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.cover_url ? <img src={p.cover_url} alt="" loading="lazy" /> : <span>Nova Edge</span>}
              </div>
              <h2>{p.title}</h2>
              <p className="muted">{dateOf(p.published_at)}</p>
              {p.excerpt && <p>{p.excerpt}</p>}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
