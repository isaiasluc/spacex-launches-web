import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { launchDetail, launchDetailWithBooster } from '../../../test/fixtures';
import { LaunchDetailHeader } from './LaunchDetailHeader';

describe('LaunchDetailHeader', () => {
  it('mostra nome, status, tipo da missão e descrição', () => {
    render(<LaunchDetailHeader launch={launchDetail} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")' })).toBeInTheDocument();
    expect(screen.getByText('Data a confirmar')).toBeInTheDocument();
    expect(screen.getByText('Governamental/Sigiloso')).toBeInTheDocument();
    expect(screen.getByText(/A classified mission for the United States Space Force/)).toBeInTheDocument();
  });

  it('mostra a imagem do lançamento', () => {
    const { container } = render(<LaunchDetailHeader launch={launchDetail} />);

    expect(container.querySelector('img')).toHaveAttribute('src', launchDetail.image.url);
  });

  it('tem link para a transmissão quando a LL2 informa uma', () => {
    render(<LaunchDetailHeader launch={launchDetailWithBooster} />);

    expect(screen.getByRole('link', { name: 'Assistir à transmissão, abre em nova aba' })).toHaveAttribute(
      'href',
      'https://x.com/i/broadcasts/2kEKJMMMkmNnPq',
    );
  });

  it('prioriza a transmissão ao vivo e mostra "Ao vivo"', () => {
    const [official] = launchDetailWithBooster.webcasts;
    const live = { ...official!, url: 'https://www.youtube.com/watch?v=live', live: true };
    render(<LaunchDetailHeader launch={{ ...launchDetailWithBooster, webcastLive: true, webcasts: [official!, live] }} />);

    expect(screen.getByText('Ao vivo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Assistir ao vivo, abre em nova aba' })).toHaveAttribute('href', live.url);
  });

  it('sem transmissão, não mostra o link', () => {
    render(<LaunchDetailHeader launch={launchDetail} />);

    expect(screen.queryByRole('link', { name: /Assistir/ })).not.toBeInTheDocument();
  });

  it('mostra o motivo da falha quando houver', () => {
    render(<LaunchDetailHeader launch={{ ...launchDetail, failReason: 'Second stage anomaly' }} />);

    expect(screen.getByText('Motivo da falha:').parentElement).toHaveTextContent('Motivo da falha: Second stage anomaly');
  });

  it('omite descrição, tipo e motivo quando não existem', () => {
    render(<LaunchDetailHeader launch={{ ...launchDetail, mission: null }} />);

    expect(screen.queryByText('Government/Top Secret')).not.toBeInTheDocument();
    expect(screen.queryByText(/classified mission/)).not.toBeInTheDocument();
    expect(screen.queryByText('Motivo da falha:')).not.toBeInTheDocument();
  });
});
