import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env } from "../env";

export const SESSION_COOKIE_NAME = "itam_session";
const SESSION_EXPIRY = "8h"; // 8-hour session window

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  department?: string | null;
  [key: string]: any;
}

const secretKey = new TextEncoder().encode(env.SESSION_SECRET);

/**
 * Creates a cryptographically signed JWT session token.
 */
export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_EXPIRY)
    .setIssuer("itam-auth")
    .setAudience("itam-platform")
    .sign(secretKey);
}

/**
 * Verifies and decodes a signed JWT session token.
 */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      issuer: "itam-auth",
      audience: "itam-platform",
    });
    return payload as unknown as SessionPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Retrieves the active session payload from Next.js cookies in Server Components & API routes.
 */
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionToken) return null;
    return await verifySessionToken(sessionToken);
  } catch (e) {
    return null;
  }
}

/**
 * Attaches the secure HTTP-only cookie to the response or cookie store.
 */
export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours in seconds
  });
}

/**
 * Clears the session cookie on logout.
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
