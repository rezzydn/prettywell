import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

/**
 * Call first in every admin server action. Middleware guards /admin pages, but an action
 * can be posted to any URL, so each one checks the session itself.
 */
export async function assertAdmin() {
  if (!(await verifySessionToken(cookies().get(ADMIN_COOKIE)?.value))) {
    throw new Error("Not authorized");
  }
}
