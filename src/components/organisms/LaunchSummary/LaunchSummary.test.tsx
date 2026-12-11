import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { LaunchDetail } from '../../../api/types';
import { launchDetail } from '../../../test/fixtures';
import { LaunchSummary } from './LaunchSummary';

const now = new Date('2026-12-10T17:46:00Z');

function renderSummary(launch: LaunchDetail = launchDetail, at = now) {
  return render(<LaunchSummary launch={launch} timeZone="America/Sao_Paulo" now={at} />);
}

const valueOf = (label: string) => within(screen.getByText(label).parentElement!).getByRole('definition');

describe('LaunchSummary', () => {
  it('mostra data com precisão, janela e quanto falta', () => {
    renderSummary();

    expect(valueOf('Data prevista')).toHaveTextContent('12 dez 2026, 21:20Precisão: minuto');
    expect(valueOf('Janela')).toHaveTextContent('21:20 às 01:20');
    expect(valueOf('Faltam')).toHaveTextContent('2d 6h 34min');
    expect(screen.queryByText('Há')).not.toBeInTheDocument();
  });

  it('depois do lançamento, mostra "Há" no lugar de "Faltam"', () => {
    renderSummary(launchDetail, new Date('2026-12-14T00:20:00Z'));

    expect(valueOf('Há')).toHaveTextContent('1d 0h 0min');
    expect(screen.queryByText('Faltam')).not.toBeInTheDocument();
  });

  it('mostra a chance de clima favorável e a atenção', () => {
    renderSummary();

    expect(screen.getByRole('meter', { name: 'Chance de clima favorável' })).toHaveAttribute('aria-valuenow', '90');
    expect(screen.getByText('Atenção: Cumulus clouds')).toBeInTheDocument();
  });

  it('mostra a agência e a plataforma com coordenadas, mapa e link', () => {
    renderSummary();

    expect(valueOf('Agência')).toHaveTextContent('United States Space Force');
    expect(valueOf('Plataforma')).toHaveTextContent('Space Launch Complex 4E');
    expect(valueOf('Plataforma')).toHaveTextContent('Vandenberg SFB, CA, USA');
    expect(valueOf('Plataforma')).toHaveTextContent('34,632° N · 120,611° O');
    expect(screen.getByRole('img', { name: 'Mapa de Space Launch Complex 4E' })).toHaveAttribute(
      'src',
      'https://example.com/slc-4e-map.jpg',
    );
    expect(screen.getByRole('link', { name: 'Abrir no mapa, abre em nova aba' })).toHaveAttribute(
      'href',
      'https://maps.example.com/slc-4e',
    );
  });

  it('esconde os itens que a LL2 não informa', () => {
    renderSummary({
      ...launchDetail,
      datePrecision: null,
      window: { start: null, end: null },
      probability: null,
      weatherConcerns: null,
      mission: null,
      launchpad: null,
    });

    expect(screen.queryByText(/Precisão/)).not.toBeInTheDocument();
    expect(screen.queryByText('Janela')).not.toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    expect(screen.queryByText(/Agência/)).not.toBeInTheDocument();
    expect(screen.queryByText('Plataforma')).not.toBeInTheDocument();
    expect(screen.getByText('Data prevista')).toBeInTheDocument();
  });
});
