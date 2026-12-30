type Lock = Pick<WakeLockSentinel, 'released' | 'release'>;
/** Część `navigator.wakeLock`, z której korzystamy. */
export type WakeLockManager = { request: (type: 'screen') => Promise<Lock> };

export interface ScreenLock {
  /** Określa, czy ekran ma się nie wygaszać. */
  keepOn: (wanted: boolean) => void;
}

/** Brak obsługi lub odmowa, np. przy słabej baterii, niczego nie psuje. */
export function createScreenLock(manager: WakeLockManager | undefined): ScreenLock {
  let isWanted = false;
  let isAsking = false;
  let lock: Lock | null = null;

  const update = async (): Promise<void> => {
    if (isAsking) return;
    isAsking = true;
    try {
      if (!isWanted) {
        await lock?.release();
        lock = null;
      } else if (document.visibilityState === 'visible' && (lock === null || lock.released)) {
        lock = (await manager?.request('screen')) ?? null;
      }
    } catch {
      lock = null;
    }
    isAsking = false;
    // Decyzja mogła się zmienić, gdy czekaliśmy na przeglądarkę.
    if (!isWanted && lock !== null) void update();
  };

  // Przeglądarka sama zwalnia blokadę, gdy aplikacja idzie w tło.
  document.addEventListener('visibilitychange', () => void update());

  return {
    keepOn: (wanted) => {
      isWanted = wanted;
      void update();
    },
  };
}
