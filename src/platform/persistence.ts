/**
 * Prosi przeglądarkę, żeby nie usuwała zapisu, gdy brakuje miejsca.
 * Odmowa lub brak obsługi niczego nie psuje: zapis działa dalej.
 */
export async function requestPersistentStorage(
  storage: Pick<StorageManager, 'persist' | 'persisted'> | undefined,
): Promise<boolean> {
  try {
    if (!storage) return false;
    return (await storage.persisted()) || (await storage.persist());
  } catch {
    return false;
  }
}
