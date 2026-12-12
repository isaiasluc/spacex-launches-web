import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
  it('no modo claro, oferece ativar o modo escuro', () => {
    render(<ThemeToggle theme="light" onToggle={() => {}} />);

    expect(screen.getByRole('button', { name: 'Ativar modo escuro' })).toBeInTheDocument();
  });

  it('no modo escuro, oferece ativar o modo claro', () => {
    render(<ThemeToggle theme="dark" onToggle={() => {}} />);

    expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toBeInTheDocument();
  });

  it('avisa o clique', async () => {
    const onToggle = vi.fn();
    render(<ThemeToggle theme="light" onToggle={onToggle} />);

    await userEvent.click(screen.getByRole('button', { name: 'Ativar modo escuro' }));

    expect(onToggle).toHaveBeenCalledOnce();
  });
});
