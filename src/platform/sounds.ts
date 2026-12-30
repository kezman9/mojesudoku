export type SoundName = 'digit' | 'mistake' | 'unit' | 'completed';

export interface Sounds {
  play: (name: SoundName) => void;
}

interface Note {
  /** Wysokość w hercach. */
  pitch: number;
  /** Początek i długość w sekundach. */
  at: number;
  length: number;
}

/** Dźwięki są krótkie i łagodne. Składamy je z tonów, więc nie potrzebują plików. */
const NOTES: Readonly<Record<SoundName, readonly Note[]>> = {
  digit: [{ pitch: 660, at: 0, length: 0.09 }],
  mistake: [
    { pitch: 311, at: 0, length: 0.14 },
    { pitch: 233, at: 0.13, length: 0.24 },
  ],
  unit: [
    { pitch: 659, at: 0, length: 0.14 },
    { pitch: 880, at: 0.11, length: 0.28 },
  ],
  completed: [
    { pitch: 523, at: 0, length: 0.2 },
    { pitch: 659, at: 0.15, length: 0.2 },
    { pitch: 784, at: 0.3, length: 0.2 },
    { pitch: 1047, at: 0.45, length: 0.6 },
  ],
};
const VOLUME = 0.2;

/** Brak obsługi dźwięku lub błąd niczego nie przerywa: gra jest wtedy cicha. */
export function createSounds(createContext: () => AudioContext): Sounds {
  // Przeglądarka pozwala na dźwięk dopiero po dotknięciu, więc czekamy do pierwszego użycia.
  let context: AudioContext | null = null;
  return {
    play: (name) => {
      try {
        context ??= createContext();
        // Telefon usypia dźwięk, gdy aplikacja jest w tle.
        if (context.state !== 'running') context.resume().catch(() => {});
        for (const note of NOTES[name]) playNote(context, note);
      } catch {
        // Bez dźwięku.
      }
    },
  };
}

function playNote(context: AudioContext, { pitch, at, length }: Note): void {
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = pitch;
  // Płynny początek i koniec zapobiegają trzaskom.
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(VOLUME, start + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}
