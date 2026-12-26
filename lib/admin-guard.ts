import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

async function isAdmin() {
  return verifySessionToken(cookies().get(ADMIN_COOKIE)?.value);
}

/**
 * Call first in every admin server action. Middleware guards /admin pages, but an action
 * can be posted to any URL, so each one checks the session itself.
 */
export async function assertAdmin() {
  if (!(await isAdmin())) {
    throw new Error("Not authorized");
  }
}

/**
 * Call first in the admin layout and every admin page. Middleware alone is not enough:
 * a middleware bug can let a request through, and on in-app navigation Next.js may render
 * a page without re-running its layout, so each page checks the session itself.
 */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
