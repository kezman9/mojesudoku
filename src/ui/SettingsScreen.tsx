import { useId } from 'react';
import type { Settings } from '#game';
import { PageHeader } from './PageHeader.tsx';
import { LEVEL_NAMES, LEVEL_ORDER } from './texts.ts';

interface SettingsScreenProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
  onBack: () => void;
}

type SwitchName = {
  [Name in keyof Settings]: Settings[Name] extends boolean ? Name : never;
}[keyof Settings];

export function SettingsScreen({ settings, onChange, onBack }: SettingsScreenProps) {
  const choice = <Name extends keyof Settings>(
    name: Name,
    label: string,
    options: readonly (readonly [Settings[Name], string])[],
    description?: string,
  ) => (
    <Choice
      label={label}
      description={description}
      options={options}
      value={settings[name]}
      onChoose={(value) => onChange({ ...settings, [name]: value })}
    />
  );
  const toggle = (name: SwitchName, label: string, description?: string) => (
    <Switch
      label={label}
      description={description}
      isOn={settings[name]}
      onChange={(isOn) => onChange({ ...settings, [name]: isOn })}
    />
  );

  return (
    <main className="page">
      <PageHeader title="Ustawienia" onBack={onBack} />

      <h2>Wygląd</h2>
      {choice('theme', 'Motyw', [
        ['light', 'Jasny'],
        ['dark', 'Ciemny'],
      ])}
      {choice('digitSize', 'Rozmiar cyfr', [
        ['large', 'Normalny'],
        ['larger', 'Większy'],
        ['largest', 'Największy'],
      ])}
      {toggle('highlight', 'Podświetlanie', 'Rząd, kolumna, blok i takie same cyfry')}
      {toggle('animations', 'Animacje')}

      <h2>Gra</h2>
      {choice(
        'hints',
        'Wskazówka',
        [
          ['gradual', 'Najpierw miejsce'],
          ['direct', 'Od razu cyfra'],
        ],
        settings.hints === 'gradual'
          ? 'Najpierw pokazuje pole, a cyfrę dopiero po drugim dotknięciu.'
          : 'Od razu pokazuje pole i cyfrę.',
      )}
      {choice('results', 'Czas i punkty', [
        ['atEnd', 'Na końcu'],
        ['always', 'Zawsze'],
        ['never', 'Nigdy'],
      ])}
      {choice(
        'dailyLevel',
        'Poziom codziennego wyzwania',
        LEVEL_ORDER.map((level) => [level, LEVEL_NAMES[level]] as const),
      )}
      {toggle('limitMistakes', 'Limit 3 błędów')}
      {toggle(
        'digitFirst',
        'Najpierw cyfra, potem pole',
        'Wybierasz cyfrę, a potem dotykasz kolejnych pól, w które ma trafić',
      )}
      {toggle('hideUsedDigits', 'Ukrywanie wykorzystanych cyfr')}
      {toggle('autoRemoveNotes', 'Automatyczne usuwanie notatek', 'Po wpisaniu poprawnej cyfry')}

      <h2>Urządzenie</h2>
      {toggle('sounds', 'Dźwięki')}
      {toggle('keepScreenOn', 'Nie wygaszaj ekranu podczas gry')}
    </main>
  );
}

interface ChoiceProps<Value> {
  label: string;
  description?: string | undefined;
  options: readonly (readonly [Value, string])[];
  value: Value;
  onChoose: (value: Value) => void;
}

function Choice<Value>({ label, description, options, value, onChoose }: ChoiceProps<Value>) {
  const id = useId();
  return (
    <div className="setting" role="group" aria-labelledby={id}>
      <span id={id}>{label}</span>
      <div className={options.length === 2 ? 'options two' : 'options'}>
        {options.map(([option, name]) => (
          <button
            key={name}
            type="button"
            className="option"
            aria-pressed={option === value}
            onClick={() => onChoose(option)}
          >
            {name}
          </button>
        ))}
      </div>
      {description !== undefined && <small>{description}</small>}
    </div>
  );
}

interface SwitchProps {
  label: string;
  description?: string | undefined;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

/** Cały wiersz jest przyciskiem, a stan jest też napisany słowem. */
function Switch({ label, description, isOn, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      className="setting switch"
      role="switch"
      aria-label={label}
      aria-checked={isOn}
      onClick={() => onChange(!isOn)}
    >
      <span>
        {label}
        {description !== undefined && <small>{description}</small>}
      </span>
      <strong>{isOn ? 'Tak' : 'Nie'}</strong>
    </button>
  );
}
