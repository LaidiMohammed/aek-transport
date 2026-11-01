import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const token = request.cookies.get("nextrans_session")?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (isAuthPage) {
    if (session) {
      const home =
        session.role === "admin"
          ? "/dashboard"
          : session.role === "driver"
            ? "/driver"
            : "/client";
      return NextResponse.redirect(new URL(home, request.url));
    }
    return NextResponse.next();
  }

  const protectedArea = pathname.startsWith("/dashboard")
    ? "admin"
    : pathname.startsWith("/driver")
      ? "driver"
      : pathname.startsWith("/client")
        ? "client"
        : null;

  if (protectedArea) {
    if (!session) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (session.role !== protectedArea) {
      const home =
        session.role === "admin"
          ? "/dashboard"
          : session.role === "driver"
            ? "/driver"
            : "/client";
      return NextResponse.redirect(new URL(home, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)"],
};
