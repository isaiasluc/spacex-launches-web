import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeTemplate } from './HomeTemplate';

describe('HomeTemplate', () => {
  it('posiciona destaque, próximos e passados, nessa ordem', () => {
    render(<HomeTemplate hero={<p>destaque</p>} upcoming={<p>próximos</p>} past={<p>passados</p>} />);

    const texts = screen.getAllByText(/destaque|próximos|passados/).map((el) => el.textContent);
    expect(texts).toEqual(['destaque', 'próximos', 'passados']);
  });

  it('define as âncoras do menu em volta das seções', () => {
    render(<HomeTemplate hero={null} upcoming={<p>próximos</p>} past={<p>passados</p>} />);

    expect(screen.getByText('próximos').closest('#proximos')).not.toBeNull();
    expect(screen.getByText('passados').closest('#passados')).not.toBeNull();
  });
});
