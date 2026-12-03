// app/edit-mode/route.ts — an admin switches "edit text on the store" on or off, then goes back to the page they were on
import { NextResponse, type NextRequest } from "next/server";
import { getUser, isAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = await getUser();
  const ok = user ? await isAdmin(user.id) : false;
  let back = "/";
  const from = request.nextUrl.searchParams.get("next") ?? request.headers.get("referer") ?? "";
  try {
    const u = new URL(from, request.nextUrl.origin);
    if (u.origin === request.nextUrl.origin && !u.pathname.startsWith("/edit-mode")) back = u.pathname + u.search;
  } catch { /* keep "/" */ }
  const res = NextResponse.redirect(new URL(back, request.nextUrl.origin));
  if (ok && request.nextUrl.searchParams.get("on") === "1") {
    res.cookies.set("ne_edit", "1", { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 8 });
  } else {
    res.cookies.delete("ne_edit");
  }
  return res;
}
