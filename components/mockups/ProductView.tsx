// components/mockups/ProductView.tsx — product page body: gallery that follows the chosen colour, plus the buy box
"use client";

import { useState, type ReactNode } from "react";
import { naira } from "@/lib/format";
import { mockupBase, productImage, teeColorKey } from "@/lib/mockups";
import ProductActions from "@/components/ProductActions";
import { effectivePrice, promoActive } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export default function ProductView({ product, extra }: { product: Product; extra?: ReactNode }) {
  const [color, setColor] = useState(product.colors[0] ?? "");
  const base = mockupBase(product);
  const tee = base === "tee";

  // Generated tees: one view with the symbol, one without. Uploaded photos: the admin's own gallery.
  const preset = product.preset?.previews;
  const own = preset ? ((teeColorKey(color) && preset[teeColorKey(color) as string]) || Object.values(preset)[0]) : null;
  const views = own
    ? [
        ...(own.front ? [{ src: own.front, label: `${product.title}, ${color}, front` }] : []),
        ...(own.back ? [{ src: own.back, label: `${product.title}, ${color}, back` }] : []),
      ]
    : base === "cap"
    ? [{ src: productImage(product, color), label: `${product.title}, ${color}` }]
    : tee
    ? [
        { src: productImage(product, color, true), label: `${product.title}, ${color} with the Nova Edge symbol` },
        { src: productImage(product, color, false), label: `${product.title}, ${color} plain` },
      ]
    : product.images.map((src, i) => ({ src, label: i === 0 ? product.title : `${product.title}, another view` }));

  const [picked, setPicked] = useState(0);
  const main = views[Math.min(picked, views.length - 1)];

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <div className="pdp-main">
          {main?.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={main.src} alt={main.label} />
          ) : (
            <span className="product-thumb-empty">No photo yet</span>
          )}
        </div>
        {views.length > 1 && (
          <div className="pdp-thumbs">
            {views.map((v, i) => (
              <button key={v.src ?? i} type="button" className={`pdp-thumb${i === picked ? " active" : ""}`} onClick={() => setPicked(i)} aria-label={v.label} aria-pressed={i === picked}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {v.src && <img src={v.src} alt="" loading="lazy" />}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pdp-info">
        <h1>{product.title}</h1>
        <p className="price price-lg">
          {promoActive(product) && <s className="price-was">{naira(product.price)}</s>} {naira(effectivePrice(product))}
          {promoActive(product) && <span className="tag tag-promo tag-inline">{product.promo_label || "Sale"}</span>}
        </p>
        {product.customizable && <p className="pdp-note">{product.preset ? "You can change this design in the designer. Customizing is included in the price." : "Customizing is included in the price."}</p>}
        {tee && !product.preset && <p className="muted">Comes with the small Nova Edge symbol on the chest. Open the designer to make it bigger, smaller, move it or remove it.</p>}
        {product.description && <p className="pdp-desc">{product.description}</p>}
        <ProductActions product={product} color={color} onColorChange={(c) => { setColor(c); setPicked(0); }} />
        {extra}
      </div>
    </div>
  );
}
