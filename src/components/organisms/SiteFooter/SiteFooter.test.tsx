import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteFooter } from './SiteFooter';

describe('SiteFooter', () => {
  it('credita a Launch Library 2 com link externo seguro', () => {
    render(<SiteFooter />);

    const link = screen.getByRole('link', { name: 'Launch Library 2' });
    expect(link).toHaveAttribute('href', 'https://thespacedevs.com/llapi');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('sem vínculo com a SpaceX');
  });
});
