import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import type { AstroCookies } from "astro";

export const ADMIN_SESSION_COOKIE = "itpln_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export interface AdminSessionPayload {
  userId: string;
  username: string;
  displayName: string;
  role: "admin";
  exp: number;
}

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "itpln-sdgs-local-session-secret-change-in-prod"
  );
}

export function hashPassword(plainPassword: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(
  plainPassword: string,
  storedHash: string
): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexHash] = parts;
  const expectedBuffer = Buffer.from(hexHash, "hex");
  const actualBuffer = scryptSync(plainPassword, salt, 64);
  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }
  return timingSafeEqual(expectedBuffer, actualBuffer);
}

function signPayload(encodedPayload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: {
  id: string;
  username: string;
  displayName: string;
  role: "admin";
}): string {
  const payload: AdminSessionPayload = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null
): AdminSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAdminSession(
  cookies: AstroCookies
): AdminSessionPayload | null {
  const token = cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export function setAdminSessionCookie(
  cookies: AstroCookies,
  token: string,
  isHttps: boolean
): void {
  cookies.set(ADMIN_SESSION_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(cookies: AstroCookies): void {
  cookies.set(ADMIN_SESSION_COOKIE, "", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
  });
  cookies.delete(ADMIN_SESSION_COOKIE, { path: "/" });
}
