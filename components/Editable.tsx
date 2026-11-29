// components/Editable.tsx — wraps a line of store wording. Visitors see plain text; a signed-in admin also sees a small pencil to edit it on the spot.
import { cache } from "react";
import type { ReactNode } from "react";
import { getUser, isAdmin } from "@/lib/auth";
import { TEXT_FIELDS, type TextKey } from "@/lib/content-fields";
import EditButton from "./EditButton";

export const currentUserIsAdmin = cache(async () => {
  try {
    const user = await getUser();
    return user ? await isAdmin(user.id) : false;
  } catch {
    return false;
  }
});

export default async function Editable({ field, value, children }: { field: TextKey; value: string; children?: ReactNode }) {
  if (!(await currentUserIsAdmin())) return <>{children ?? value}</>;
  const f = TEXT_FIELDS[field];
  return (
    <>
      {children ?? value}
      <EditButton field={field} label={f.label} value={value} max={f.max} multiline={Boolean(f.multiline)} />
    </>
  );
}
