import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);
const adminOrigin = (process.env.ADMIN_ORIGIN ?? "https://admin.sharehopeforall.org").replace(/\/$/, "");
const adminHostname = new URL(adminOrigin).hostname;
const publicHostnames = new Set(["sharehopeforall.org", "www.sharehopeforall.org"]);
const localizedAdminPath = /^\/(en|fr)\/admin(?:\/|$)/;
const localeRoot = /^\/(en|fr)\/?$/;

function adminDestination(request: NextRequest, pathname = request.nextUrl.pathname) {
  const destination = new URL(adminOrigin);
  destination.pathname = pathname;
  destination.search = request.nextUrl.search;
  return destination;
}

export default function proxy(request: NextRequest) {
  const hostname = request.nextUrl.hostname.toLowerCase();
  const pathname = request.nextUrl.pathname;
  const visualEditorPreview = request.nextUrl.searchParams.get("visualEditor") === "1";

  if (hostname === adminHostname) {
    if (pathname === "/") return NextResponse.redirect(adminDestination(request, "/en/admin/login"));
    const locale = pathname.match(localeRoot)?.[1];
    if (locale && !visualEditorPreview) return NextResponse.redirect(adminDestination(request, `/${locale}/admin/login`));
  }

  if (publicHostnames.has(hostname) && localizedAdminPath.test(pathname)) {
    return NextResponse.redirect(adminDestination(request));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|backend-api|trpc|_next|_vercel|.*\\..*).*)"],
};
