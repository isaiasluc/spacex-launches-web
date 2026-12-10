import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './SiteHeader';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader />
    </MemoryRouter>,
  );
}

describe('SiteHeader', () => {
  it('a marca leva à página inicial', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'SpaceX Launches' })).toHaveAttribute('href', '/');
  });

  it('o menu leva às seções da página inicial', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'Próximos' })).toHaveAttribute('href', '/#proximos');
    expect(screen.getByRole('link', { name: 'Passados' })).toHaveAttribute('href', '/#passados');
  });

  it('na inicial sem hash, "Próximos" fica ativo', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'Próximos' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('link', { name: 'Passados' })).not.toHaveAttribute('aria-current');
  });

  it('com #passados, "Passados" fica ativo', () => {
    renderAt('/#passados');

    expect(screen.getByRole('link', { name: 'Passados' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('link', { name: 'Próximos' })).not.toHaveAttribute('aria-current');
  });

  it('fora da página inicial, nenhum item fica ativo', () => {
    renderAt('/launches/abc');

    expect(screen.getByRole('navigation', { name: 'Seções' }).querySelector('[aria-current]')).toBeNull();
  });
});
