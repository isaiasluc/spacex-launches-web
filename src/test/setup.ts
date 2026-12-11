import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom não implementa a rolagem da janela; o PageLayout rola para o topo a cada troca de rota.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
});
