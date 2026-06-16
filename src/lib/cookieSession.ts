/**
 * Cookie-based session utility (client-side safe).
 * Uses a plain JSON cookie (not httpOnly) for client-side reading,
 * making it Vercel-compatible without needing a dedicated middleware.
 */

const COOKIE_NAME = 'gradscope_session';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface CookieUser {
  _id: string;
  name: string;
  email: string;
}

export function setSessionCookie(user: CookieUser): void {
  if (typeof document === 'undefined') return;
  const value = encodeURIComponent(JSON.stringify(user));
  document.cookie = `${COOKIE_NAME}=${value}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`;
}

export function getSessionCookie(): CookieUser | null {
  if (typeof document === 'undefined') return null;
  try {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [key, ...rest] = cookie.trim().split('=');
      if (key === COOKIE_NAME) {
        const value = rest.join('=');
        return JSON.parse(decodeURIComponent(value));
      }
    }
  } catch {
    // Malformed cookie — ignore
  }
  return null;
}

export function clearSessionCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=; max-age=0; path=/; SameSite=Lax`;
}
