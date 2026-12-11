import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { launchDetail } from '../../../test/fixtures';
import { LaunchDetailHeader } from './LaunchDetailHeader';

describe('LaunchDetailHeader', () => {
  it('mostra nome, status, tipo da missão e descrição', () => {
    render(<LaunchDetailHeader launch={launchDetail} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();
    expect(screen.getByText('A confirmar')).toBeInTheDocument();
    expect(screen.getByText('Government/Top Secret')).toBeInTheDocument();
    expect(screen.getByText('Classified payload for the National Reconnaissance Office.')).toBeInTheDocument();
  });

  it('mostra a imagem do lançamento', () => {
    const { container } = render(<LaunchDetailHeader launch={launchDetail} />);

    expect(container.querySelector('img')).toHaveAttribute('src', 'https://example.com/f9.jpg');
  });

  it('mostra o motivo da falha quando houver', () => {
    render(<LaunchDetailHeader launch={{ ...launchDetail, failReason: 'Second stage anomaly' }} />);

    expect(screen.getByText('Motivo da falha:').parentElement).toHaveTextContent('Motivo da falha: Second stage anomaly');
  });

  it('omite descrição, tipo e motivo quando não existem', () => {
    render(<LaunchDetailHeader launch={{ ...launchDetail, mission: null }} />);

    expect(screen.queryByText('Government/Top Secret')).not.toBeInTheDocument();
    expect(screen.queryByText(/Classified payload/)).not.toBeInTheDocument();
    expect(screen.queryByText('Motivo da falha:')).not.toBeInTheDocument();
  });
});
