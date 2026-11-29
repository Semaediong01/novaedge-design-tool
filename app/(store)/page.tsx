// app/(store)/page.tsx — home
import Image from "next/image";
import Link from "next/link";
import { Palette, Shirt, ShieldCheck } from "lucide-react";
import { getHomeProducts } from "@/lib/products";
import { getSiteContent } from "@/lib/store-data";
import ProductCard from "@/components/ProductCard";
import Editable from "@/components/Editable";
import HomeReviews from "@/components/HomeReviews";
import NewsletterSignup from "@/components/NewsletterSignup";
import { getWelcomeOffer } from "@/lib/welcome";

export default async function HomePage() {
  const [products, content, offer] = await Promise.all([getHomeProducts(8), getSiteContent(), getWelcomeOffer()]);

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><Editable field="hero_eyebrow" value={content.hero_eyebrow} /></p>
            <h1 className="hero-title">
              <Editable field="hero_title" value={content.hero_title} /> <em><Editable field="hero_accent" value={content.hero_accent} /></em>
            </h1>
            <p className="hero-sub"><Editable field="hero_sub" value={content.hero_sub} /></p>
            <div className="hero-cta">
              <Link href="/shop" className="btn btn-lg">
                Shop now
              </Link>
              <Link href="/shop?custom=1" className="btn btn-lg btn-ghost">
                Design your own
              </Link>
            </div>
          </div>

          <div className="hero-stage" aria-hidden>
            <span className="hud hud-tl">NE // 001</span>
            <span className="hud hud-tr">FRONT</span>
            <span className="hud hud-bl">PRINT AREA 220 × 300</span>
            <span className="hud hud-br">● LIVE PREVIEW</span>
            <span className="hero-scan" />
            <Image className="hero-mark" src="/brand/ne-monogram-white.png" alt="" width={389} height={328} />
            <div className="hero-tee">
              <div className="hero-tee-print">
                <Image className="hero-tee-symbol" src="/brand/ne-monogram-white.png" alt="" width={389} height={328} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="value-strip" aria-label="Why Nova Edge">
        <div className="container value-grid">
          <div className="value-item">
            <Shirt size={26} aria-hidden />
            <div>
              <strong>Plain or personalized</strong>
              <span>Wear it clean, or add your own design</span>
            </div>
          </div>
          <div className="value-item">
            <Palette size={26} aria-hidden />
            <div>
              <strong>Customizing is free</strong>
              <span>No surcharge for your own design</span>
            </div>
          </div>
          <div className="value-item">
            <ShieldCheck size={26} aria-hidden />
            <div>
              <strong>Secure checkout</strong>
              <span>Pay safely with Paystack</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Shop the collection</h2>
          <Link href="/shop" className="text-link">
            See everything
          </Link>
        </div>
        {products.length > 0 ? (
          <div className="grid-products">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="empty-state">New pieces are on the way. Check back soon.</p>
        )}
      </section>

      <section className="container section why-section">
        <h2><Editable field="why_title" value={content.why_title} /></h2>
        <div className="why-grid">
          {([1, 2, 3] as const).map((n) => (
            <div key={n} className="why-card">
              <h3><Editable field={`why_${n}_title`} value={content[`why_${n}_title`]} /></h3>
              <p><Editable field={`why_${n}_text`} value={content[`why_${n}_text`]} /></p>
            </div>
          ))}
        </div>
      </section>

      <HomeReviews />

      <section className="steps-band">
        <div className="container">
          <p className="eyebrow">Design your own</p>
          <h2>Your idea, on your clothes, in three steps</h2>
          <ol className="steps">
            <li>
              <strong>Pick your piece.</strong> Choose your style, color and size.
            </li>
            <li>
              <strong>Make it yours.</strong> Keep the Nova Edge symbol, resize it, or remove it. Add text, shapes or your own image.
            </li>
            <li>
              <strong>We deliver it.</strong> We make your piece and bring it to you. Customizing costs nothing extra.
            </li>
          </ol>
          <Link href="/shop?custom=1" className="btn btn-lg btn-light">
            Start designing
          </Link>
        </div>
      </section>

      {offer.enabled && (
        <section className="container section signup-band">
          <h2><Editable field="signup_title" value={content.signup_title} /></h2>
          <p><Editable field="signup_text" value={content.signup_text} /></p>
          <NewsletterSignup />
        </section>
      )}
    </main>
  );
}
