/**
 * JWT utilities using `jose` (Edge-compatible, no Node crypto dependency).
 * Tokens are stored in HTTP-only cookies for XSS safety.
 */
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET ?? "fallback_dev_secret_change_me"
);

const COOKIE_NAME = "fl_token";
const TOKEN_TTL = "7d";

export interface TokenPayload extends JWTPayload {
  userId: string;
  role: "freelancer" | "client";
  email: string;
}

/** Sign a JWT and return the token string. */
export async function signToken(payload: Omit<TokenPayload, keyof JWTPayload>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(SECRET);
}

/** Verify a JWT string and return its payload. Throws on invalid/expired. */
export async function verifyToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, SECRET);
  return payload as TokenPayload;
}

/** Read and verify the auth cookie from the current request. */
export async function getSessionFromCookie(): Promise<TokenPayload | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifyToken(token);
  } catch {
    return null;
  }
}

/** Set the auth cookie (call from API route Response). */
export function buildAuthCookieHeader(token: string): string {
  const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${
    process.env.NODE_ENV === "production" ? "; Secure" : ""
  }`;
}

/** Clear the auth cookie. */
export function buildClearCookieHeader(): string {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`;
}
