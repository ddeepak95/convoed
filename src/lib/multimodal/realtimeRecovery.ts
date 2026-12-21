export interface OutstandingUsage {
  sessionId: string;
  lease: string;
  totals: { input: number; output: number; thinking: number; audioIn: number; audioOut: number };
}

// Store only unfinished cleanup, never an active conversation or provider token.
// Private browsing can disable sessionStorage. Memory still covers screen locks.
const pending = new Map<string, OutstandingUsage>();
export function realtimeRecovery(attemptId: string) {
  const key = "realtime-cleanup:" + attemptId;
  function read(): OutstandingUsage | undefined {
    const inMemory = pending.get(key);
    if (inMemory) return inMemory;
    try {
      const raw = sessionStorage.getItem(key);
      const value = raw && JSON.parse(raw);
      if (value?.lease && value.sessionId && value.totals) return value;
    } catch {
      /* Storage unavailable. */
    }
  }
  function remember(record: OutstandingUsage) {
    pending.set(key, record);
    try {
      sessionStorage.setItem(key, JSON.stringify(record));
    } catch {
      /* In memory only. */
    }
  }
  function clear(lease: string) {
    if (read()?.lease !== lease) return;
    pending.delete(key);
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* In memory only. */
    }
  }
  return { read, remember, clear };
}
