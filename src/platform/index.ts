/** Dźwięk, blokada wygaszania ekranu, trwały zapis i aktualizacje PWA. */
export { requestPersistentStorage } from './persistence.ts';
export { createUpdates, type RegisterServiceWorker, type Updates } from './updates.ts';
export { createSounds, type SoundName, type Sounds } from './sounds.ts';
export { createScreenLock, type ScreenLock, type WakeLockManager } from './wakeLock.ts';
