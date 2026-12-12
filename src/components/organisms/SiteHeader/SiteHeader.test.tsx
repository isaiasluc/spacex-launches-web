import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('o menu leva às páginas de próximos e passados', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'Próximos' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Passados' })).toHaveAttribute('href', '/past');
  });

  it('em /, "Próximos" é a página atual', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'Próximos' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Passados' })).not.toHaveAttribute('aria-current');
  });

  it('em /past, "Passados" é a página atual', () => {
    renderAt('/past');

    expect(screen.getByRole('link', { name: 'Passados' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Próximos' })).not.toHaveAttribute('aria-current');
  });

  it('no detalhe de um lançamento, nenhum item fica ativo', () => {
    renderAt('/launches/abc');

    expect(screen.getByRole('navigation', { name: 'Principal' }).querySelector('[aria-current]')).toBeNull();
  });

  it('o botão de tema alterna entre escuro e claro e guarda a escolha', async () => {
    renderAt('/');

    await userEvent.click(screen.getByRole('button', { name: 'Ativar modo escuro' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    await userEvent.click(screen.getByRole('button', { name: 'Ativar modo claro' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
