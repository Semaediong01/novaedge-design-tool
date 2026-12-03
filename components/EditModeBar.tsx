// components/EditModeBar.tsx — shown to an admin while "edit text on the store" is on
import { editingText } from "@/components/Editable";

export default async function EditModeBar() {
  if (!(await editingText())) return null;
  return (
    <div className="edit-bar" role="status">
      <span>Editing mode: click a ✎ to change that text.</span>
      <a href="/edit-mode?on=0" className="btn btn-sm btn-light">Done</a>
    </div>
  );
}
