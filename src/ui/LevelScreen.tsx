import { useState } from 'react';
import type { Level } from '#engine';
import { Dialog } from './Dialog.tsx';
import { LEVEL_NAMES, LEVEL_ORDER } from './texts.ts';

interface LevelScreenProps {
  /** Czy nowa gra zastąpi rozpoczętą. */
  hasUnfinished: boolean;
  onChoose: (level: Level) => void;
  onBack: () => void;
}

export function LevelScreen({ hasUnfinished, onChoose, onBack }: LevelScreenProps) {
  const [toConfirm, setToConfirm] = useState<Level | null>(null);

  return (
    <main className="menu">
      <h1>Wybierz poziom</h1>
      <div className="levels">
        {LEVEL_ORDER.map((level) => (
          <button
            key={level}
            type="button"
            className="button"
            onClick={() => (hasUnfinished ? setToConfirm(level) : onChoose(level))}
          >
            {LEVEL_NAMES[level]}
          </button>
        ))}
      </div>
      <button type="button" className="button quiet" onClick={onBack}>
        Wróć
      </button>
      {toConfirm !== null && (
        <Dialog
          title="Zacząć nową grę?"
          actions={[
            { label: 'Zacznij nową', onClick: () => onChoose(toConfirm) },
            { label: 'Zostaw rozpoczętą', onClick: onBack },
          ]}
        >
          <p>Rozpoczęta gra zostanie usunięta.</p>
        </Dialog>
      )}
    </main>
  );
}
