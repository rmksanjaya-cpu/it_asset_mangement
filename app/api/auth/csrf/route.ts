import { NextResponse } from "next/server";
import { generateCsrfToken, CSRF_COOKIE_NAME } from "@/lib/security/csrf";
import { env } from "@/lib/env";

export async function GET() {
  const { cookieValue, tokenValue } = generateCsrfToken();

  const response = NextResponse.json({
    success: true,
    csrfToken: tokenValue,
  });

  response.cookies.set(CSRF_COOKIE_NAME, cookieValue, {
    httpOnly: false, // Accessible so client JS can read or pass via custom header
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return response;
}
