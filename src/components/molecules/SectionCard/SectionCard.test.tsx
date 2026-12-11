import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SectionCard } from './SectionCard';

describe('SectionCard', () => {
  it('é uma região nomeada pelo título, com subtítulo e conteúdo', () => {
    render(
      <SectionCard title="Foguete" subtitle="SpaceX · reutilizável">
        <p>conteúdo</p>
      </SectionCard>,
    );

    const region = screen.getByRole('region', { name: 'Foguete' });
    expect(region).toHaveTextContent('SpaceX · reutilizável');
    expect(region).toHaveTextContent('conteúdo');
  });
});
