// app/(store)/blog/[slug]/page.tsx — one blog post, with share buttons for social media
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublished } from "@/lib/pages";
import { Markdown } from "@/lib/markdown";

type Props = { params: Promise<{ slug: string }> };
const site = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublished("post", slug);
  if (!post) return { title: "Nova Edge" };
  const desc = post.excerpt || post.body.replace(/[#*>\-\[\]()!]/g, "").slice(0, 160);
  return {
    title: `${post.title} · Nova Edge`,
    description: desc,
    openGraph: { title: post.title, description: desc, type: "article", ...(post.cover_url ? { images: [post.cover_url] } : {}) },
    twitter: { card: post.cover_url ? "summary_large_image" : "summary", title: post.title, description: desc },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPublished("post", slug);
  if (!post) notFound();
  const url = `${site()}/blog/${post.slug}`;
  const text = encodeURIComponent(post.title);
  const link = encodeURIComponent(url);
  return (
    <main className="container section narrow article">
      <p className="muted"><Link href="/blog">← All posts</Link></p>
      <h1>{post.title}</h1>
      {post.published_at && <p className="muted">{new Date(post.published_at).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {post.cover_url && <img src={post.cover_url} alt="" className="post-hero" />}
      <Markdown text={post.body} />
      <div className="share-row" aria-label="Share this post">
        <span className="panel-label">Share</span>
        <a className="btn btn-sm btn-ghost" href={`https://wa.me/?text=${text}%20${link}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn btn-sm btn-ghost" href={`https://twitter.com/intent/tweet?text=${text}&url=${link}`} target="_blank" rel="noopener noreferrer">X</a>
        <a className="btn btn-sm btn-ghost" href={`https://www.facebook.com/sharer/sharer.php?u=${link}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      </div>
    </main>
  );
}
