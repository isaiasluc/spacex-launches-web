import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('fica escondido de leitores de tela e aceita o tamanho por classe', () => {
    const { container } = render(<Skeleton className="h-6 w-24" />);

    const block = container.firstChild;
    expect(block).toHaveAttribute('aria-hidden', 'true');
    expect(block).toHaveClass('animate-pulse', 'h-6', 'w-24');
  });
});
