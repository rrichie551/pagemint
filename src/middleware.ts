import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  let res: NextResponse;

  if (pathname.startsWith("/app")) {
    const userId = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!userId) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(pathname + req.nextUrl.search)}`;
      return NextResponse.redirect(url);
    }
  }
  if ((pathname === "/login" || pathname === "/signup") && (await verifySession(req.cookies.get(SESSION_COOKIE)?.value))) {
    const url = req.nextUrl.clone();
    url.pathname = "/app";
    url.search = "";
    if (searchParams.get("plan")) {
      url.pathname = "/app/billing";
      url.search = `?plan=${encodeURIComponent(searchParams.get("plan")!)}`;
    } else if (searchParams.get("idea")) {
      url.pathname = "/app/new";
      url.search = `?${searchParams.toString()}`;
    }
    return NextResponse.redirect(url);
  }
  res = NextResponse.next();

  // Remember who referred this visitor, and which campaign brought them, for 30 days.
  const ref = searchParams.get("ref");
  if (ref && /^[a-z0-9]{4,20}$/.test(ref) && !req.cookies.get("pm_ref")) {
    res.cookies.set("pm_ref", ref, { maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/" });
  }
  const utm = Object.fromEntries(UTM_KEYS.filter((k) => searchParams.get(k)).map((k) => [k, searchParams.get(k)!.slice(0, 100)]));
  if (Object.keys(utm).length && !req.cookies.get("pm_src")) {
    res.cookies.set("pm_src", JSON.stringify({ ...utm, landing: pathname }), { maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|images|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"],
};
