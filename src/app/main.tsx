import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { requestPersistentStorage } from '#platform';
import { App } from './App.tsx';
import { createServices } from './services.ts';

const root = document.getElementById('root');
if (!root) throw new Error('Brak elementu #root w index.html');

const services = createServices(localStorage);
void requestPersistentStorage(navigator.storage);

createRoot(root).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
);
