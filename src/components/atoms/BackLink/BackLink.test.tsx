import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { BackLink } from './BackLink';

function App({ initial }: { initial: string[] }) {
  return (
    <MemoryRouter initialEntries={initial} initialIndex={initial.length - 1}>
      <Routes>
        <Route path="/" element={<p>Página Próximos</p>} />
        <Route path="/past" element={<Link to="/launches/abc">Abrir detalhe</Link>} />
        <Route path="/launches/:id" element={<BackLink>Voltar</BackLink>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('BackLink', () => {
  it('volta para a página de onde a pessoa veio', async () => {
    render(<App initial={['/past']} />);

    await userEvent.click(screen.getByRole('link', { name: 'Abrir detalhe' }));
    await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));

    expect(screen.getByRole('link', { name: 'Abrir detalhe' })).toBeInTheDocument();
  });

  it('sem página anterior no app (link aberto direto), vai para o fallback', async () => {
    render(<App initial={['/launches/abc']} />);

    await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));

    expect(screen.getByText('Página Próximos')).toBeInTheDocument();
  });

  it('é um link de verdade para o fallback (teclado e nova aba funcionam)', () => {
    render(
      <MemoryRouter>
        <BackLink fallback="/past">Voltar</BackLink>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/past');
  });
});
