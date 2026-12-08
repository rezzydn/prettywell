import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, adminConfigured, verifySessionToken } from "@/lib/admin-auth";

const LOGIN = "/admin/login";

// Admin studio pages need a valid session cookie; everyone else goes to the login page.
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === LOGIN) return NextResponse.next();

  if (!adminConfigured()) {
    return new NextResponse("Studio is closed: set ADMIN_PASSWORD and ADMIN_SESSION_SECRET.", { status: 503 });
  }
  if (await verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.next();
  }

  const url = req.nextUrl.clone();
  url.pathname = LOGIN;
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
