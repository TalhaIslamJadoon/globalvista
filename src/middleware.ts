import { NextResponse, type NextRequest } from "next/server";

/**
 * Visitor-country detection for currency/language defaults only (no tracking).
 * On Cloudflare Pages the `cf-ipcountry` header carries the visitor country;
 * we forward it as a short-lived cookie the client currency provider reads.
 * Manual currency choice in localStorage always beats this.
 */
export function middleware(request: NextRequest) {
  const country = request.headers.get("cf-ipcountry");
  const response = NextResponse.next();
  if (country && /^[A-Z]{2}$/.test(country) && country !== "XX" && country !== "T1") {
    response.cookies.set("gv-country", country, {
      path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax",
    });
  }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
