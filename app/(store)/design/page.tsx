// app/(store)/design/page.tsx — the designer. Needs an account (the proxy sends visitors to log in).
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProduct } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";
import { mockupBase, teeColorKey } from "@/lib/mockups";
import { effectivePrice } from "@/lib/pricing";
import { getBackPrintPrice, getTemplates } from "@/lib/store-data";
import { getLibrary } from "@/lib/library";
import DesignCanvas from "./DesignCanvas";

export const metadata = { title: "Designer · Nova Edge" };

export default async function DesignPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; designId?: string; size?: string; color?: string; templateId?: string }>;
}) {
  const { productId, designId, size, color, templateId } = await searchParams;
  const qs = new URLSearchParams();
  if (productId) qs.set("productId", productId);
  if (designId) qs.set("designId", designId);
  if (size) qs.set("size", size);
  if (color) qs.set("color", color);
  if (templateId) qs.set("templateId", templateId);
  const user = await requireUser(`/design?${qs.toString()}`);

  if (!productId) {
    return (
      <main className="container section narrow">
        <h1>Pick something to design</h1>
        <p className="lede">Choose a piece first, then open the designer from its page.</p>
        <Link href="/shop?custom=1" className="btn btn-lg">Browse customizable pieces</Link>
      </main>
    );
  }

  const product = await getProduct(productId);
  const base = product ? mockupBase(product) : null;
  const mockup = base !== null;
  if (!product || !product.customizable || (!mockup && !product.images[0])) notFound();

  let initialDesign = null;
  if (designId) {
    const supabase = await createClient();
    const { data: design } = await supabase
      .from("designs")
      .select("*")
      .eq("id", designId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (design?.locked) {
      return (
        <main className="container section narrow">
          <h1>This design is already ordered</h1>
          <p className="lede">Designs can&apos;t be changed after the order is placed. You can start a new one from the product page.</p>
          <Link href={`/product/${product.id}`} className="btn btn-lg">Back to the product</Link>
        </main>
      );
    }
    if (design && design.product_id === product.id) {
      initialDesign = { id: design.id as string, elements: design.elements as never[], printUrl: design.print_url as string | null, hasBack: Boolean(design.back_print_url) };
    }
  }

  const templates = (await getTemplates(product.category)).map((t) => ({
    id: t.id,
    title: t.title,
    preview_url: t.preview_url,
    elements: Array.isArray(t.elements) ? t.elements : [],
  }));

  return (
    <DesignCanvas
      userId={user.id}
      product={{
        id: product.id,
        title: product.title,
        image: mockup ? null : product.images[0],
        mockup,
        base: base ?? undefined,
        price: effectivePrice(product),
        sizes: product.sizes,
        colors: product.colors,
        symbolDefault: product.symbol_default,
        allowUploads: product.allow_uploads,
        soldOutVariants: product.sold_out_variants,
        backPrice: base === "tee" ? await getBackPrintPrice() : 0,
        presetElements: product.preset?.variants?.[teeColorKey(color ?? product.colors[0]) ?? ""]?.elements ?? product.preset?.elements,
      }}
      templates={templates}
      library={await getLibrary()}
      initialTemplateId={!initialDesign && templateId ? templateId : null}
      initialDesign={initialDesign}
      initialSize={size && product.sizes.includes(size) ? size : (product.sizes[0] ?? "")}
      initialColor={color && product.colors.includes(color) ? color : (product.colors[0] ?? "")}
    />
  );
}
