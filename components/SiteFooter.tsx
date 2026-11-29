// components/SiteFooter.tsx
import Image from "next/image";
import Link from "next/link";

import { getShopSections } from "@/lib/categories";
import { getSiteContent } from "@/lib/store-data";
import { listPublished } from "@/lib/pages";
import { getWelcomeOffer } from "@/lib/welcome";
import Editable from "@/components/Editable";
import NewsletterSignup from "@/components/NewsletterSignup";

export default async function SiteFooter() {
  const [sections, content, pages, posts, offer] = await Promise.all([getShopSections(), getSiteContent(), listPublished("page"), listPublished("post", 1), getWelcomeOffer()]);
  const infoPages = pages.filter((p) => p.show_in_footer);
  const handle = content.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/\/$/, "");
  return (
    <footer className="site-footer">
      {offer.enabled && (
        <div className="container footer-signup">
          <div>
            <h3 className="footer-signup-title"><Editable field="signup_title" value={content.signup_title} /></h3>
            <p><Editable field="signup_text" value={content.signup_text} /></p>
          </div>
          <NewsletterSignup tone="dark" />
        </div>
      )}
      <div className="container footer-grid">
        <div>
          <Link href="/" aria-label="Nova Edge Clothing, home">
            <Image className="footer-logo" src="/brand/novaedge-logo-white.png" alt="Nova Edge Clothing" width={696} height={431} />
          </Link>
          <p className="footer-note"><Editable field="footer_tagline" value={content.footer_tagline} /></p>
          {(content.contact_email || content.contact_phone || handle) && (
            <p className="footer-note">
              {content.contact_email && <a href={`mailto:${content.contact_email}`}>{content.contact_email}</a>}
              {content.contact_phone && <><br /><a href={`tel:${content.contact_phone}`}>{content.contact_phone}</a></>}
              {handle && <><br /><a href={`https://instagram.com/${handle}`} target="_blank" rel="noopener noreferrer">Instagram: @{handle}</a></>}
            </p>
          )}
        </div>
        <div>
          <h3>Shop</h3>
          <Link href="/shop">All products</Link>
          {sections.map((s) => (
            <Link key={s.name} href={`/shop?category=${encodeURIComponent(s.name)}`}>
              {s.name}
              {s.soon && <span className="soon-tag">Soon</span>}
            </Link>
          ))}
          <Link href="/shop?custom=1">Design your own</Link>
        </div>
        <div>
          <h3>Help</h3>
          {infoPages.map((p) => <Link key={p.id} href={`/p/${p.slug}`}>{p.title}</Link>)}
          {posts.length > 0 && <Link href="/blog">Blog</Link>}
          {content.contact_email && <a href={`mailto:${content.contact_email}`}>Contact us</a>}
          <Link href="/orders">Where&apos;s my order?</Link>
        </div>
        <div>
          <h3>Account</h3>
          <Link href="/login">Log in</Link>
          <Link href="/signup">Create account</Link>
          <Link href="/orders">My orders</Link>
        </div>
      </div>
      <p className="container footer-fine">© {new Date().getFullYear()} Nova Edge. Secure payments by Paystack.</p>
    </footer>
  );
}
