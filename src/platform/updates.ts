/** Część `registerSW` z `virtual:pwa-register`, z której korzystamy. */
export type RegisterServiceWorker = (options: {
  immediate: boolean;
  /** Nowa wersja jest pobrana i czeka na włączenie. */
  onNeedRefresh: () => void;
  /** Zastępuje natychmiastowe wczytanie strony, które wtyczka robi sama. */
  onNeedReload: () => void;
  onRegisteredSW: (
    url: string,
    registration: Pick<ServiceWorkerRegistration, 'update'> | undefined,
  ) => void;
}) => () => Promise<void>;

export interface Updates {
  /** Określa, czy wolno teraz wczytać nową wersję. Czekająca wczyta się od razu po zgodzie. */
  allow: (allowed: boolean) => void;
}

/** Wczytuje nowe wersje aplikacji tylko wtedy, gdy nie przerwie to gry. */
export function createUpdates(
  register: RegisterServiceWorker,
  container: Pick<EventTarget, 'addEventListener'>,
  reload: () => void,
): Updates {
  let isAllowed = false;
  let waiting: (() => void) | null = null;

  const runWhenAllowed = (step: () => void): void => {
    if (isAllowed) step();
    else waiting = step;
  };

  const activate = register({
    immediate: true,
    onNeedRefresh: () => {
      // Nową wersję mogła włączyć inna karta, a gracz mógł zacząć grę, więc zgoda jest potrzebna
      // ponownie. `onNeedReload` tu nie wystarcza: pomija stronę otwartą po raz pierwszy.
      container.addEventListener('controllerchange', () => runWhenAllowed(reload), { once: true });
      runWhenAllowed(() => void activate());
    },
    onNeedReload: () => {},
    onRegisteredSW: (_url, registration) => {
      // Zainstalowana aplikacja bywa otwarta całymi dniami, a sama szuka nowej wersji tylko przy starcie.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        registration?.update().catch(() => {
          // Brak internetu: sprawdzimy przy następnym powrocie.
        });
      });
    },
  });

  return {
    allow: (allowed) => {
      isAllowed = allowed;
      if (!allowed || waiting === null) return;
      const step = waiting;
      waiting = null;
      step();
    },
  };
}
