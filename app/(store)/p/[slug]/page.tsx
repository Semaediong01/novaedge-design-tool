// app/(store)/p/[slug]/page.tsx — an info page (about, shipping policy, privacy...)
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublished } from "@/lib/pages";
import { Markdown } from "@/lib/markdown";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublished("page", slug);
  return { title: page ? `${page.title} · Nova Edge` : "Nova Edge" };
}

export default async function InfoPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPublished("page", slug);
  if (!page) notFound();
  return (
    <main className="container section narrow article">
      <h1>{page.title}</h1>
      <Markdown text={page.body} />
    </main>
  );
}
