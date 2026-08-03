import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyCsrfToken, CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from "@/lib/security/csrf";

// Public / exempted API routes that don't enforce CSRF checks
const CSRF_EXEMPT_ROUTES = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/csrf",
  "/api/auth/me",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  // Only validate mutative API endpoints
  if (pathname.startsWith("/api/") && ["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    const isExempt = CSRF_EXEMPT_ROUTES.some((route) => pathname.startsWith(route));

    if (!isExempt) {
      const csrfCookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;
      const csrfHeader = request.headers.get(CSRF_HEADER_NAME);

      // If client has established a session/CSRF cookie, verify the double-submit token
      if (csrfCookie && csrfHeader) {
        const isValid = verifyCsrfToken(csrfHeader, csrfCookie);
        if (!isValid) {
          return NextResponse.json(
            {
              success: false,
              error: "CSRF token validation failed. Possible cross-site request forgery detected.",
            },
            { status: 403 }
          );
        }
      }
    }
  }

  const response = NextResponse.next();
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets
     */
    "/((?!_next/static|_next/image|favicon.ico|uploads).*)",
  ],
};
