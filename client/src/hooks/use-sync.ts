import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { META_KEYS, SYNC_INTERVAL_MS } from '../config/constants';
import { metaRepository } from '../db/meta-repository';
import { syncService } from '../services/sync-service';

export interface SyncStatus {
  lastSuccessAt: string | null;
  lastError: string | null;
  serverUrl: string;
  /** This device holds a login token. */
  signedIn: boolean;
}

export function useSyncStatus(): SyncStatus | undefined {
  return useLiveQuery(async () => ({
    lastSuccessAt: (await metaRepository.get(META_KEYS.syncLastSuccessAt)) ?? null,
    lastError: (await metaRepository.get(META_KEYS.syncLastError)) ?? null,
    serverUrl: (await metaRepository.get(META_KEYS.syncServerUrl)) ?? '',
    signedIn: (await metaRepository.get(META_KEYS.authToken)) !== undefined,
  }), []);
}

export function useSyncActions() {
  const [isSyncing, setIsSyncing] = useState(false);
  return {
    isSyncing,
    async syncNow() {
      setIsSyncing(true);
      await syncService.syncNow();
      setIsSyncing(false);
    },
    setServerUrl: syncService.setServerUrl,
  };
}

/** Syncs on start, at a regular interval, when the network comes back and when the app is reopened. */
export function useAutoSync(): void {
  useEffect(() => {
    const sync = () => void syncService.syncNow();
    const syncWhenVisible = () => document.visibilityState === 'visible' && sync();
    sync();
    const interval = setInterval(sync, SYNC_INTERVAL_MS);
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', syncWhenVisible);
    return () => {
      clearInterval(interval);
      window.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', syncWhenVisible);
    };
  }, []);
}
