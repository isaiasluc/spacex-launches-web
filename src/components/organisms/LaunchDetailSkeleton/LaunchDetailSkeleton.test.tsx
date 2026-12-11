import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LaunchDetailSkeleton } from './LaunchDetailSkeleton';

describe('LaunchDetailSkeleton', () => {
  it('anuncia o carregamento para leitores de tela', () => {
    render(<LaunchDetailSkeleton />);

    expect(screen.getByLabelText('Carregando o lançamento')).toHaveAttribute('aria-busy', 'true');
  });
});
