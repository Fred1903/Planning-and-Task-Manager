import { META_KEYS, SYNC_REQUEST_TIMEOUT_MS } from '../config/constants';
import { metaRepository } from '../db/meta-repository';

const UNAUTHORIZED = 401;
const TOO_MANY_REQUESTS = 429;

/** The server asks for the password (no token on this device, or an expired one). */
export class AuthRequiredError extends Error {}
/** Too many wrong passwords from this address: wait before trying again. */
export class LoginLockedError extends Error {}

/** Calls the sync server: the one set in Settings, or by default the one the app was opened from. */
export async function requestServer(path: string, init?: RequestInit): Promise<unknown> {
  const base = (await metaRepository.get(META_KEYS.syncServerUrl)) ?? '';
  const token = await metaRepository.get(META_KEYS.authToken);
  const headers = new Headers(init?.headers);
  if (token !== undefined) headers.set('authorization', `Bearer ${token}`);
  const response = await fetch(`${base}${path}`, { ...init, headers, signal: AbortSignal.timeout(SYNC_REQUEST_TIMEOUT_MS) });
  if (response.status === UNAUTHORIZED) throw new AuthRequiredError();
  if (response.status === TOO_MANY_REQUESTS) throw new LoginLockedError();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
