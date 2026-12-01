import { AUTH_API_PATH, META_KEYS } from '../config/constants';
import { metaRepository } from '../db/meta-repository';
import { AuthRequiredError, LoginLockedError, requestServer } from './server-api';
import { syncService } from './sync-service';

export type LoginOutcome = 'ok' | 'wrongPassword' | 'locked' | 'unreachable';

/** Signs this device in to the sync server. The token is kept on this device only. */
export const authService = {
  async login(password: string): Promise<LoginOutcome> {
    try {
      const response = await requestServer(`${AUTH_API_PATH}/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (typeof response !== 'object' || response === null || !('token' in response) || typeof response.token !== 'string') {
        return 'unreachable';
      }
      await metaRepository.set(META_KEYS.authToken, response.token);
      await syncService.syncNow();
      return 'ok';
    } catch (error) {
      if (error instanceof AuthRequiredError) return 'wrongPassword';
      if (error instanceof LoginLockedError) return 'locked';
      return 'unreachable';
    }
  },

  /** Local data stays on the device; it just stops syncing until the next login. */
  async logout(): Promise<void> {
    await metaRepository.remove([META_KEYS.authToken]);
    await metaRepository.set(META_KEYS.syncLastError, 'auth');
  },
};
