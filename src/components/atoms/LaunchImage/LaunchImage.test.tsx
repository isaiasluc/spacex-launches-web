import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LaunchImage } from './LaunchImage';

describe('LaunchImage', () => {
  it('mostra a imagem quando há URL', () => {
    render(<LaunchImage src="https://example.com/f9.jpg" alt="Falcon 9 na plataforma" />);

    expect(screen.getByRole('img', { name: 'Falcon 9 na plataforma' })).toHaveAttribute('src', 'https://example.com/f9.jpg');
  });

  it('mostra o substituto quando não há URL', () => {
    render(<LaunchImage src={null} alt="Falcon 9" />);

    const fallback = screen.getByRole('img', { name: 'Falcon 9' });
    expect(fallback.tagName).toBe('DIV');
  });

  it('troca pelo substituto quando a imagem não carrega', () => {
    render(<LaunchImage src="https://example.com/quebrada.jpg" alt="Falcon 9" />);

    fireEvent.error(screen.getByRole('img'));

    expect(screen.getByRole('img', { name: 'Falcon 9' }).tagName).toBe('DIV');
  });

  it('substituto decorativo (alt vazio) fica escondido de leitores de tela', () => {
    const { container } = render(<LaunchImage src={null} alt="" />);

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
