import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('é type="button" por padrão e chama onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Tentar de novo</Button>);

    const button = screen.getByRole('button', { name: 'Tentar de novo' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('aplica a variante', () => {
    render(<Button variant="secondary">Ok</Button>);

    expect(screen.getByRole('button')).toHaveClass('bg-surface', 'border-line');
  });

  it('aceita type="submit" quando pedido', () => {
    render(<Button type="submit">Enviar</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });
});
