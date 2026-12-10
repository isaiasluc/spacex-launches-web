import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../api/errors';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('mostra a mensagem amigável do erro como alerta', () => {
    render(<ErrorState error={new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR')} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível buscar os lançamentos agora.');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('com onRetry, mostra "Tentar de novo"', async () => {
    const onRetry = vi.fn();
    render(<ErrorState error={new ApiError('x', 0, 'NETWORK_ERROR')} onRetry={onRetry} />);

    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
