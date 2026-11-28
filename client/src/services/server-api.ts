import { META_KEYS, SYNC_REQUEST_TIMEOUT_MS } from '../config/constants';
import { metaRepository } from '../db/meta-repository';

/** Calls the sync server: the one set in Settings, or by default the one the app was opened from. */
export async function requestServer(path: string, init?: RequestInit): Promise<unknown> {
  const base = (await metaRepository.get(META_KEYS.syncServerUrl)) ?? '';
  const response = await fetch(`${base}${path}`, { ...init, signal: AbortSignal.timeout(SYNC_REQUEST_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
