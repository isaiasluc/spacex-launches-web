import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LaunchesTemplate } from './LaunchesTemplate';

describe('LaunchesTemplate', () => {
  it('posiciona aviso, destaque e lista, nessa ordem', () => {
    render(<LaunchesTemplate notice={<p>aviso</p>} hero={<p>destaque</p>} list={<p>lista</p>} />);

    const texts = screen.getAllByText(/aviso|destaque|lista/).map((el) => el.textContent);
    expect(texts).toEqual(['aviso', 'destaque', 'lista']);
  });

  it('o aviso é opcional', () => {
    const { container } = render(<LaunchesTemplate hero={<p>destaque</p>} list={<p>lista</p>} />);

    expect(container.firstChild?.childNodes).toHaveLength(2);
  });
});
