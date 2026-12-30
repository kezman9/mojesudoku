import type { Hint } from '#game';
import { explainHint } from './texts.ts';

interface HintPanelProps {
  hint: Hint;
  page: number;
  onNextPage: () => void;
  onApply: () => void;
  onClose: () => void;
}

/** Zastępuje klawiaturę cyfr. Dłuższe rozumowanie dzieli na strony, po jednym kroku. */
export function HintPanel({ hint, page, onNextPage, onApply, onClose }: HintPanelProps) {
  const pages = hint.kind === 'steps' ? hint.steps.length : 1;
  const isLast = page === pages - 1;
  return (
    <section className="hint-panel" aria-label="Wskazówka" aria-live="polite">
      <p>
        {pages > 1 && <strong>{`${page + 1} z ${pages}. `}</strong>}
        {explainHint(hint, page)}
      </p>
      <div className="hint-actions">
        <button type="button" className="button" onClick={onClose}>
          Zamknij
        </button>
        <button type="button" className="button primary" onClick={isLast ? onApply : onNextPage}>
          {!isLast ? 'Dalej' : hint.kind === 'mistake' ? 'Usuń' : `Wpisz ${hint.placement.digit}`}
        </button>
      </div>
    </section>
  );
}
