import { NextResponse, type NextRequest } from "next/server";

const AUTH_PATHS = ["/login", "/arrivee-setup"];

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const isAuthPage = AUTH_PATHS.includes(pathname);

  // The backend rejected this session, so drop its cookies to avoid a redirect loop.
  if (pathname === "/login" && searchParams.has("expired")) {
    const response = NextResponse.next();
    response.cookies.delete("access_token");
    response.cookies.delete("refresh_token");
    return response;
  }

  const isLoggedIn = request.cookies.has("access_token");

  if (!isLoggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (isLoggedIn && (isAuthPage || pathname === "/")) {
    return NextResponse.redirect(new URL("/home", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/arrivee-setup",
    "/home/:path*",
    "/admission/:path*",
    "/gate/:path*",
    "/reception/:path*",
    "/finance/:path*",
    "/settings/:path*",
  ],
};
