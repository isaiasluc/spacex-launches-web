import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('usa o tom neutro por padrão', () => {
    render(<Badge>Indefinido</Badge>);

    expect(screen.getByText('Indefinido')).toHaveClass('bg-neutral-bg', 'text-neutral-fg');
  });

  it.each([
    ['success', 'bg-success-bg'],
    ['warning', 'bg-warning-bg'],
    ['danger', 'bg-danger-bg'],
  ] as const)('tom %s', (tone, expectedClass) => {
    render(<Badge tone={tone}>Selo</Badge>);

    expect(screen.getByText('Selo')).toHaveClass(expectedClass);
  });
});
