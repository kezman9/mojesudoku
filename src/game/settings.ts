import type { Level } from '#engine';
import type { GameRules } from './reducer.ts';

export interface Settings {
  theme: 'light' | 'dark';
  digitSize: 'large' | 'larger' | 'largest';
  /** Kiedy pokazywać czas i punkty. */
  results: 'atEnd' | 'always' | 'never';
  /** Czy wskazówka najpierw pokazuje samo miejsce, czy od razu cyfrę. */
  hints: 'gradual' | 'direct';
  dailyLevel: Level;
  sounds: boolean;
  animations: boolean;
  limitMistakes: boolean;
  digitFirst: boolean;
  hideUsedDigits: boolean;
  autoRemoveNotes: boolean;
  highlight: boolean;
  keepScreenOn: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  digitSize: 'larger',
  results: 'atEnd',
  hints: 'gradual',
  dailyLevel: 'medium',
  sounds: true,
  animations: true,
  limitMistakes: false,
  digitFirst: false,
  hideUsedDigits: true,
  autoRemoveNotes: true,
  highlight: true,
  keepScreenOn: true,
};

export const MISTAKE_LIMIT = 3;

export const rulesOf = (settings: Settings): GameRules => ({
  autoRemoveNotes: settings.autoRemoveNotes,
  mistakeLimit: settings.limitMistakes ? MISTAKE_LIMIT : null,
});
