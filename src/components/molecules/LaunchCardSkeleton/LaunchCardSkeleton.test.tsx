import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LaunchCardSkeleton } from './LaunchCardSkeleton';

describe('LaunchCardSkeleton', () => {
  it('desenha 4 blocos no formato do cartão, escondido de leitores de tela', () => {
    const { container } = render(<LaunchCardSkeleton />);

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveAttribute('aria-hidden', 'true');
    expect(card.children).toHaveLength(4);
  });
});
