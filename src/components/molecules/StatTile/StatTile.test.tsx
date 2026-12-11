import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatTile } from './StatTile';

describe('StatTile', () => {
  it('mostra rótulo (dt) e valor (dd)', () => {
    render(
      <dl>
        <StatTile label="Altura" value="70 m" />
      </dl>,
    );

    expect(screen.getByRole('term')).toHaveTextContent('Altura');
    expect(screen.getByRole('definition')).toHaveTextContent('70 m');
  });

  it('mostra "—" sem valor', () => {
    render(
      <dl>
        <StatTile label="Custo" value={null} />
      </dl>,
    );

    expect(screen.getByRole('definition')).toHaveTextContent('—');
  });
});
