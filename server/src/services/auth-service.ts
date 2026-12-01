import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { AUTH_TOKEN_LIFETIME_MS } from '../config/constants';

const digest = (text: string) => createHash('sha256').update(text).digest();

/**
 * Single-user password login. A device that gives the right password receives a signed token
 * "<expiry>.<signature>" that it sends with every request. The signing key is derived from the
 * password: changing APP_PASSWORD signs every device out. No password = no login (local use only).
 */
export function createAuthService(password: string | null, now: () => number = Date.now) {
  const key = password === null ? null : digest(`planning-session:${password}`);
  const sign = (signingKey: Buffer, payload: string) => createHmac('sha256', signingKey).update(payload).digest('base64url');

  return {
    enabled: key !== null,

    /** A new token, or null when the password is wrong. Compared in constant time. */
    login(attempt: string): string | null {
      if (password === null || key === null || !timingSafeEqual(digest(attempt), digest(password))) return null;
      const payload = String(now() + AUTH_TOKEN_LIFETIME_MS);
      return `${payload}.${sign(key, payload)}`;
    },

    /** Whether the token was signed with the current password and has not expired. */
    verify(token: string): boolean {
      if (key === null) return true;
      const [payload, signature, ...rest] = token.split('.');
      if (payload === undefined || signature === undefined || rest.length > 0) return false;
      const expected = Buffer.from(sign(key, payload));
      const given = Buffer.from(signature);
      return given.length === expected.length && timingSafeEqual(given, expected) && Number(payload) > now();
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
