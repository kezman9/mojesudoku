import type { Hint } from '#game';
import { explainHint, HINT_INTRO } from './texts.ts';

interface HintPanelProps {
  hint: Hint;
  /** Numer kroku albo `HINT_INTRO`. */
  page: number;
  /** Pokazuje następną stronę, a na ostatniej wykonuje wskazówkę. */
  onNext: () => void;
  onClose: () => void;
}

/** Zastępuje klawiaturę cyfr. Dłuższe rozumowanie dzieli na strony, po jednym kroku. */
export function HintPanel({ hint, page, onNext, onClose }: HintPanelProps) {
  const pages = hint.kind === 'steps' ? hint.steps.length : 1;
  const next =
    page === HINT_INTRO
      ? pages > 1
        ? 'Wyjaśnij'
        : 'Pokaż cyfrę'
      : page < pages - 1
        ? 'Dalej'
        : hint.kind === 'mistake'
          ? 'Usuń'
          : `Wpisz ${hint.placement.digit}`;
  return (
    <section className="hint-panel" aria-label="Wskazówka" aria-live="polite">
      <p>
        {pages > 1 && page !== HINT_INTRO && <strong>{`${page + 1} z ${pages}. `}</strong>}
        {explainHint(hint, page)}
      </p>
      <div className="hint-actions">
        <button type="button" className="button" onClick={onClose}>
          Zamknij
        </button>
        <button type="button" className="button primary" onClick={onNext}>
          {next}
        </button>
      </div>
    </section>
  );
}
