import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScrollToHash } from './useScrollToHash';

function Page() {
  useScrollToHash();
  return (
    <>
      <Link to={{ pathname: '/', hash: '#proximos' }}>Ir para próximos</Link>
      <section id="proximos" />
      <section id="passados" />
    </>
  );
}

function setup(initial = '/') {
  const scroll = vi.fn();
  // jsdom não implementa scrollIntoView
  Element.prototype.scrollIntoView = scroll;
  render(
    <MemoryRouter initialEntries={[initial]}>
      <Page />
    </MemoryRouter>,
  );
  return scroll;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useScrollToHash', () => {
  it('rola até a seção do hash ao abrir a página', () => {
    const scroll = setup('/#passados');

    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll.mock.contexts[0]).toBe(document.getElementById('passados'));
  });

  it('rola de novo quando o hash muda por um link do app', async () => {
    const scroll = setup('/');
    expect(scroll).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('link', { name: 'Ir para próximos' }));

    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll.mock.contexts[0]).toBe(document.getElementById('proximos'));
  });

  it('ignora hash de elemento que não existe', () => {
    const scroll = setup('/#nao-existe');

    expect(scroll).not.toHaveBeenCalled();
  });
});
