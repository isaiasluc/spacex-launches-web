import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PageLayout } from './PageLayout';

describe('PageLayout', () => {
  it('monta cabeçalho, conteúdo e rodapé, nessa ordem', () => {
    render(
      <MemoryRouter>
        <PageLayout>
          <p>Conteúdo da página</p>
        </PageLayout>
      </MemoryRouter>,
    );

    const header = screen.getByRole('banner');
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');

    expect(main).toHaveTextContent('Conteúdo da página');
    expect(header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('tem o atalho "Pular para o conteúdo" apontando para o main', () => {
    render(
      <MemoryRouter>
        <PageLayout>
          <p>Oi</p>
        </PageLayout>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute('href', '#conteudo');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'conteudo');
  });
});
