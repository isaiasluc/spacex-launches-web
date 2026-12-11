import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('mostra título, descrição e ação', () => {
    render(<EmptyState title="Página não encontrada" description="Confira o endereço." action={<a href="/">Início</a>} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Página não encontrada' })).toBeInTheDocument();
    expect(screen.getByText('Confira o endereço.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Início' })).toBeInTheDocument();
  });

  it('pode usar h1 quando ocupa a página inteira', () => {
    render(<EmptyState title="Página não encontrada" headingLevel={1} />);

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});
