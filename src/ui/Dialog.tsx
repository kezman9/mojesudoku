import { useEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: string;
  children?: ReactNode;
  /** Od najważniejszej. */
  actions: readonly { label: string; onClick: () => void }[];
}

/** Pytanie na środku ekranu. Zamyka je tylko wybór jednej z odpowiedzi. */
export function Dialog({ title, children, actions }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.querySelector('button')?.focus(), []);

  return (
    <div className="backdrop">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2>{title}</h2>
        {children}
        {actions.map(({ label, onClick }, index) => (
          <button
            key={label}
            type="button"
            className={index === 0 ? 'button primary' : 'button'}
            onClick={onClick}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
