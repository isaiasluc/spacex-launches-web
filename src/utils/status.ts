import type { Landing, LaunchStatus } from '../api/types';

/** Tom visual do selo. Cada tom tem um par de cores nos tokens (bg + fg) em src/index.css. */
export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

export interface StatusInfo {
  label: string;
  tone: StatusTone;
}

/** Status da LL2 (pelo abbrev) → texto em português e tom. */
const STATUS_BY_ABBREV: Record<string, StatusInfo> = {
  Go: { label: 'Confirmado', tone: 'success' },
  TBC: { label: 'Data a confirmar', tone: 'warning' },
  TBD: { label: 'Data a definir', tone: 'neutral' },
  Hold: { label: 'Em espera', tone: 'warning' },
  'In Flight': { label: 'Em voo', tone: 'success' },
  Success: { label: 'Sucesso', tone: 'success' },
  Failure: { label: 'Falha', tone: 'danger' },
  'Partial Failure': { label: 'Falha parcial', tone: 'danger' },
};

/** Status desconhecido mostra o nome que veio da API, em tom neutro, para nunca sumir da tela. */
export function getStatusInfo(status: LaunchStatus | null | undefined): StatusInfo {
  if (!status) return { label: 'Sem status', tone: 'neutral' };
  return STATUS_BY_ABBREV[status.abbrev] ?? { label: status.name, tone: 'neutral' };
}

/**
 * Resultado do pouso de um booster.
 * - sem tentativa: o booster não pousa (é descartado)
 * - success null: ainda não aconteceu (lançamento futuro)
 */
export function getLandingInfo(landing: Landing | null | undefined): StatusInfo {
  if (!landing || landing.attempt === false) return { label: 'Sem tentativa de pouso', tone: 'neutral' };
  if (landing.success === true) return { label: 'Pousou', tone: 'success' };
  if (landing.success === false) return { label: 'Pouso falhou', tone: 'danger' };
  return { label: 'Resultado após o lançamento', tone: 'neutral' };
}
