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

  it('sem horário definido, não mostra janela nem contagem', () => {
    renderSummary({ ...launchDetail, date: '2026-12-31T00:00:00Z', datePrecision: 'Month' });

    expect(valueOf('Data prevista')).toHaveTextContent('dez 2026Precisão: mês');
    expect(screen.queryByText('Janela')).not.toBeInTheDocument();
    expect(screen.queryByText('Faltam')).not.toBeInTheDocument();
    expect(screen.queryByText('Há')).not.toBeInTheDocument();
  });

  it('mostra a órbita e a plataforma com o local', () => {
    renderSummary();

    expect(valueOf('Órbita')).toHaveTextContent('Polar Orbit');
    expect(valueOf('Plataforma')).toHaveTextContent('Space Launch Complex 4E');
    expect(valueOf('Plataforma')).toHaveTextContent('Vandenberg SFB, CA, USA');
  });

  it('esconde os itens que a LL2 não informa', () => {
    renderSummary({
      ...launchDetail,
      datePrecision: null,
      window: { start: null, end: null },
      mission: null,
    });

    expect(screen.queryByText(/Precisão/)).not.toBeInTheDocument();
    expect(screen.queryByText('Janela')).not.toBeInTheDocument();
    expect(screen.queryByText('Órbita')).not.toBeInTheDocument();
    expect(screen.getByText('Data prevista')).toBeInTheDocument();
  });
});
