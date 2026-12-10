import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('mostra o cabeçalho e a página inicial', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'SpaceX Launches' })).toBeInTheDocument();
    expect(screen.getByText('Página inicial em construção.')).toBeInTheDocument();
  });

  it('mostra aviso em rota desconhecida', () => {
    render(
      <MemoryRouter initialEntries={['/nao-existe']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Página não encontrada.')).toBeInTheDocument();
  });
});
