import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScrollToTop } from './useScrollToTop';

function Layout({ children }: { children: React.ReactNode }) {
  useScrollToTop();
  return <>{children}</>;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useScrollToTop', () => {
  it('volta ao topo ao abrir e a cada troca de rota', async () => {
    // jsdom não implementa a rolagem
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={['/']}>
        <Layout>
          <Routes>
            <Route path="/" element={<Link to="/past">Passados</Link>} />
            <Route path="/past" element={<p>Página de passados</p>} />
          </Routes>
        </Layout>
      </MemoryRouter>,
    );
    expect(scrollTo).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('link', { name: 'Passados' }));

    expect(screen.getByText('Página de passados')).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
  });
});
