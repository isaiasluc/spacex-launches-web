import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { useContentsquarePageviews } from './useContentsquarePageviews';

function Layout({ children }: { children: React.ReactNode }) {
  useContentsquarePageviews();
  return <>{children}</>;
}

function renderApp() {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={['/']}>
        <Layout>
          <Routes>
            <Route path="/" element={<Link to="/past">Passados</Link>} />
            <Route path="/past" element={<Link to="/launches/abc?ref=hero#topo">Detalhe</Link>} />
            <Route path="/launches/:id" element={<p>Detalhe</p>} />
          </Routes>
        </Layout>
      </MemoryRouter>
    </StrictMode>,
  );
}

afterEach(() => {
  delete window._uxa;
});

describe('useContentsquarePageviews', () => {
  it('não reenvia a primeira página e envia cada navegação uma vez, mesmo no StrictMode', async () => {
    window._uxa = [];
    renderApp();
    expect(window._uxa).toEqual([]);

    await userEvent.click(screen.getByRole('link', { name: 'Passados' }));
    await userEvent.click(screen.getByRole('link', { name: 'Detalhe' }));

    expect(window._uxa).toEqual([
      ['trackPageview', '/past'],
      ['trackPageview', '/launches/abc?ref=hero?__topo'],
    ]);
  });

  it('não faz nada quando o tag não foi iniciado (sem ID)', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('link', { name: 'Passados' }));
    expect(window._uxa).toBeUndefined();
  });
});
