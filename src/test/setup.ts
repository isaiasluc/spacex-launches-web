import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { installMatchMedia, resetMatchMedia } from './matchMedia';

// jsdom não implementa a rolagem da janela; o PageLayout rola para o topo a cada troca de rota.
window.scrollTo = () => {};

// jsdom também não tem matchMedia; o tema (claro/escuro) usa para ler a preferência do sistema.
installMatchMedia();

afterEach(() => {
  cleanup();
  resetMatchMedia();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.documentElement.style.colorScheme = '';
});
