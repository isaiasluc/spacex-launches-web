import { formatFullDate } from '../../../utils/date';

export interface StaleNoticeProps {
  /** `meta.cachedAt` da resposta: quando a API buscou o dado na LL2. */
  cachedAt: string;
  timeZone?: string;
}

/**
 * Aviso de dados desatualizados (molécula). Aparece quando a API respondeu com `meta.stale: true`:
 * o dado passou do tempo de frescor e a API está buscando de novo na LL2 (ou não conseguiu, por limite
 * de chamadas ou LL2 fora). Como não dá para saber qual dos casos, o texto é neutro, sem falar em "fora do ar".
 */
export function StaleNotice({ cachedAt, timeZone }: StaleNoticeProps) {
  return (
    <p role="status" className="m-0 rounded-xl border border-warning-bg bg-warning-bg px-4 py-3 text-sm text-warning-fg">
      Mostrando dados de{' '}
      <time dateTime={cachedAt} className="font-semibold">
        {formatFullDate(cachedAt, { timeZone })}
      </time>
      . Estamos atualizando as informações.
    </p>
  );
}
