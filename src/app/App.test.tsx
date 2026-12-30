import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from './App.tsx';

it('otwiera się na ekranie głównym', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'MojeSudoku' })).toBeDefined();
});
