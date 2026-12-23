import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const isLoginPage = pathname === "/login";

  // The backend rejected this session, so drop its cookies to avoid a redirect loop.
  if (isLoginPage && searchParams.has("expired")) {
    const response = NextResponse.next();
    response.cookies.delete("access_token");
    response.cookies.delete("refresh_token");
    return response;
  }

  const isLoggedIn = request.cookies.has("access_token");

  if (!isLoggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (isLoggedIn && (isLoginPage || pathname === "/")) {
    return NextResponse.redirect(new URL("/home", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/home/:path*",
    "/admission/:path*",
    "/gate/:path*",
    "/reception/:path*",
    "/finance/:path*",
    "/settings/:path*",
  ],
};
