import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LaunchDetailTemplate } from './LaunchDetailTemplate';

function renderTemplate(notice?: React.ReactNode) {
  return render(
    <LaunchDetailTemplate
      back={<p>voltar</p>}
      notice={notice}
      header={<p>cabeçalho</p>}
      main={
        <>
          <p>foguete</p>
          <p>boosters</p>
        </>
      }
      aside={<p>resumo</p>}
    />,
  );
}

describe('LaunchDetailTemplate', () => {
  it('posiciona voltar, aviso, cabeçalho, coluna principal e lateral, nessa ordem', () => {
    renderTemplate(<p>aviso</p>);

    const texts = screen.getAllByText(/voltar|aviso|cabeçalho|foguete|boosters|resumo/).map((el) => el.textContent);
    expect(texts).toEqual(['voltar', 'aviso', 'cabeçalho', 'foguete', 'boosters', 'resumo']);
  });

  it('a lateral é um <aside> com nome para leitores de tela', () => {
    renderTemplate();

    expect(screen.getByRole('complementary', { name: 'Resumo do lançamento' })).toHaveTextContent('resumo');
  });

  it('o aviso é opcional', () => {
    renderTemplate();

    expect(screen.queryByText('aviso')).not.toBeInTheDocument();
    expect(screen.getByText('cabeçalho')).toBeInTheDocument();
  });

  it('a página toda é um <article>', () => {
    const { container } = renderTemplate();

    expect(container.firstChild?.nodeName).toBe('ARTICLE');
  });
});
