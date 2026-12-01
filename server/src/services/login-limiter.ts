/** Refuses logins from an address after too many wrong passwords in a short time (guessing attacks). */
export function createLoginLimiter(maxFailures: number, windowMs: number, now: () => number = Date.now) {
  const failures = new Map<string, number[]>();
  const recent = (client: string) => (failures.get(client) ?? []).filter((time) => now() - time < windowMs);

  return {
    isLocked(client: string): boolean {
      return recent(client).length >= maxFailures;
    },
    recordFailure(client: string): void {
      failures.set(client, [...recent(client), now()]);
    },
    reset(client: string): void {
      failures.delete(client);
    },
  };
}

export type LoginLimiter = ReturnType<typeof createLoginLimiter>;
