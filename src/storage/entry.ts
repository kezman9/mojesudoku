/** Część interfejsu `localStorage`, której używa zapis. */
export type Backend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Entry<T> {
  /** Uszkodzone, brakujące lub nieznane dane dają wartość domyślną. */
  load(): T;
  /** Zwraca `false`, gdy urządzenie nie przyjęło zapisu, np. z braku miejsca. */
  save(value: T): boolean;
}

export interface EntryOptions<T> {
  key: string;
  version: number;
  /** Pod kluczem `n` jest zmiana danych z wersji `n` na `n + 1`. */
  migrations?: Readonly<Record<number, (data: unknown) => unknown>>;
  isValid: (data: unknown) => data is T;
  fallback: T;
}

/** Jeden klucz w magazynie. Każdy wpis ma numer wersji, więc błąd w jednym nie wpływa na inne. */
export function createEntry<T>(backend: Backend, options: EntryOptions<T>): Entry<T> {
  const { key, version, migrations = {}, isValid, fallback } = options;
  return {
    load() {
      try {
        const text = backend.getItem(key);
        if (text === null) return fallback;
        const saved = JSON.parse(text) as { version?: unknown; data?: unknown } | null;
        if (!Number.isInteger(saved?.version)) return fallback;
        let data = saved!.data;
        for (let from = saved!.version as number; from !== version; from++) {
          const migrate = migrations[from];
          if (migrate === undefined) return fallback;
          data = migrate(data);
        }
        return isValid(data) ? data : fallback;
      } catch {
        return fallback;
      }
    },

    save(value) {
      try {
        backend.setItem(key, JSON.stringify({ version, data: value }));
        return true;
      } catch {
        return false;
      }
    },
  };
}
