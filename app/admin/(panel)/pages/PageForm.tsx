// PageForm.tsx — edit a page or blog post (with a cover picture upload)
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { savePage } from "./actions";

type Initial = { id?: string; kind: "page" | "post"; title: string; slug: string; excerpt: string; body: string; cover_url: string | null; published: boolean; show_in_footer: boolean };

export default function PageForm({ initial }: { initial: Initial }) {
  const [cover, setCover] = useState(initial.cover_url ?? "");
  const [status, setStatus] = useState("");
  const post = initial.kind === "post";

  const onCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) { setStatus("Use a PNG, JPG or WEBP picture."); return; }
    if (f.size > 5 * 1024 * 1024) { setStatus("That picture is over 5 MB."); return; }
    setStatus("Uploading…");
    const supabase = createClient();
    const path = `pages/${crypto.randomUUID()}.${f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg"}`;
    const { error } = await supabase.storage.from("product-images").upload(path, f, { contentType: f.type });
    if (error) { setStatus("Upload failed. Try again."); return; }
    setCover(supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl);
    setStatus("Picture added. Save to keep it.");
  };

  return (
    <form action={savePage} className="ad-form page-form">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="kind" value={initial.kind} />
      <input type="hidden" name="cover_url" value={cover} />
      <label className="field-group">
        <span className="panel-label">Title</span>
        <input className="field" name="title" defaultValue={initial.title} maxLength={120} required />
      </label>
      <label className="field-group">
        <span className="panel-label">Web address ({post ? "/blog/" : "/p/"}…)</span>
        <input className="field" name="slug" defaultValue={initial.slug} maxLength={80} placeholder="made from the title if left empty" />
      </label>
      {post && (
        <>
          <label className="field-group">
            <span className="panel-label">Short summary (shown on the blog page and when shared)</span>
            <input className="field" name="excerpt" defaultValue={initial.excerpt} maxLength={300} />
          </label>
          <div className="field-group">
            <span className="panel-label">Cover picture (used when you share the post)</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover && <img src={cover} alt="" className="cover-preview" />}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onCover} />
            {cover && <button type="button" className="btn btn-sm btn-ghost" onClick={() => setCover("")}>Remove picture</button>}
          </div>
        </>
      )}
      <label className="field-group">
        <span className="panel-label">Text</span>
        <textarea className="field" name="body" defaultValue={initial.body} rows={18} />
        <span className="muted">
          Leave a blank line between paragraphs. <code># Heading</code>, <code>## Smaller heading</code>, <code>**bold**</code>, <code>*italic*</code>, <code>- list item</code>, <code>[link text](https://…)</code>, <code>![picture](https://…)</code>.
        </span>
      </label>
      <label className="option-row"><input type="checkbox" name="published" defaultChecked={initial.published} /> <span>Published (visible to customers)</span></label>
      {!post && <label className="option-row"><input type="checkbox" name="show_in_footer" defaultChecked={initial.show_in_footer} /> <span>Show a link in the footer</span></label>}
      {status && <p className="muted" role="status">{status}</p>}
      <div className="ad-actions"><button type="submit" className="btn">Save</button></div>
    </form>
  );
}
