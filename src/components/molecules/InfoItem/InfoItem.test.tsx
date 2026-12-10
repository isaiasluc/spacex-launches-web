import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoItem } from './InfoItem';

describe('InfoItem', () => {
  it('mostra rótulo (dt) e valor (dd) dentro de um <dl>', () => {
    render(
      <dl>
        <InfoItem label="Órbita">Polar Orbit</InfoItem>
      </dl>,
    );

    expect(screen.getByRole('term')).toHaveTextContent('Órbita');
    expect(screen.getByRole('definition')).toHaveTextContent('Polar Orbit');
  });
});
