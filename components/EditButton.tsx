// components/EditButton.tsx — the pencil and the small editor admins get next to editable wording
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveContentField } from "@/app/admin/(panel)/content/actions";

export default function EditButton({ field, label, value, max, multiline }: { field: string; label: string; value: string; max: number; multiline: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setError("");
    const res = await saveContentField(field, text);
    setBusy(false);
    if (!res.ok) { setError(res.error); return; }
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <button type="button" className="edit-pencil" onClick={() => { setText(value); setOpen(true); }} aria-label={`Edit: ${label}`} title={`Edit: ${label}`}>
        ✎
      </button>
      {open && (
        <div className="edit-backdrop" role="dialog" aria-modal="true" aria-label={`Edit ${label}`} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="edit-box">
            <strong>{label}</strong>
            {multiline ? (
              <textarea className="field" rows={4} value={text} maxLength={max} onChange={(e) => setText(e.target.value)} autoFocus />
            ) : (
              <input className="field" value={text} maxLength={max} onChange={(e) => setText(e.target.value)} autoFocus />
            )}
            <span className="muted">{text.length} / {max}</span>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="edit-actions">
              <button type="button" className="btn btn-sm" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
