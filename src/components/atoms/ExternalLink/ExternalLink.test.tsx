import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExternalLink } from './ExternalLink';

describe('ExternalLink', () => {
  it('abre em nova aba com rel="noreferrer" e avisa leitores de tela', () => {
    render(<ExternalLink href="https://en.wikipedia.org/wiki/Falcon_9">Wikipédia</ExternalLink>);

    const link = screen.getByRole('link', { name: 'Wikipédia, abre em nova aba' });
    expect(link).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Falcon_9');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });
});
