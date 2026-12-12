import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StaleNotice } from './StaleNotice';

describe('StaleNotice', () => {
  it('avisa que os dados são antigos e de quando são', () => {
    render(<StaleNotice cachedAt="2026-12-10T17:40:00.000Z" timeZone="America/Sao_Paulo" />);

    const notice = screen.getByRole('status');
    expect(notice).toHaveTextContent('Mostrando dados de 10 dez 2026, 14:40. Estamos atualizando as informações.');
    expect(notice).not.toHaveTextContent('fora do ar');
    expect(screen.getByText('10 dez 2026, 14:40')).toHaveAttribute('datetime', '2026-12-10T17:40:00.000Z');
  });
});
