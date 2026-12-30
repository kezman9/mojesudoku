import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { createServices } from './services.ts';

const root = document.getElementById('root');
if (!root) throw new Error('Brak elementu #root w index.html');

const services = createServices(localStorage);

createRoot(root).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
);
