import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ButtonLink } from './ButtonLink';

function renderLink(ui: React.ReactNode) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe('ButtonLink', () => {
  it('é um link com cara de botão primário', () => {
    renderLink(<ButtonLink to="/launches/abc">Ver detalhes</ButtonLink>);

    const link = screen.getByRole('link', { name: 'Ver detalhes' });
    expect(link).toHaveAttribute('href', '/launches/abc');
    expect(link).toHaveClass('bg-primary');
  });

  it('aplica a variante', () => {
    renderLink(
      <ButtonLink to="/" variant="secondary">
        Voltar
      </ButtonLink>,
    );

    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveClass('bg-surface');
  });
});
