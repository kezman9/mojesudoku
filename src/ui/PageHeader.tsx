import { BACK_ICON } from './icons.tsx';

/** Nagłówek dłuższego ekranu. Zostaje na górze przy przewijaniu, żeby powrót był zawsze pod ręką. */
export function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="page-header">
      <button type="button" className="icon-button" onClick={onBack} aria-label="Ekran główny">
        {BACK_ICON}
      </button>
      <h1>{title}</h1>
    </header>
  );
}
