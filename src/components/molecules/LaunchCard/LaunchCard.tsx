import { Link } from 'react-router';
import type { Launch } from '../../../api/types';
import { formatLaunchDate } from '../../../utils/date';
import { getLaunchTitle, getShortLocation } from '../../../utils/launch';
import { StatusBadge } from '../../atoms';

export interface LaunchCardProps {
  launch: Launch;
  /** "upcoming" destaca a data em azul; "past" deixa em cinza. */
  variant?: 'upcoming' | 'past';
  /** Repassado ao formatador de datas (útil nos testes). */
  timeZone?: string;
}

/**
 * Cartão de lançamento (molécula): data, missão, foguete e local, e o status.
 * O cartão inteiro é um link para /launches/:id.
 */
export function LaunchCard({ launch, variant = 'upcoming', timeZone }: LaunchCardProps) {
  const title = getLaunchTitle(launch);
  const details = [launch.rocket, getShortLocation(launch)].filter(Boolean).join(' · ');

  return (
    <Link
      to={`/launches/${launch.id}`}
      className="group flex w-full flex-col gap-3 rounded-2xl border border-line bg-surface p-[22px] text-ink no-underline transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <time
        dateTime={launch.date ?? undefined}
        className={`text-[13px] font-semibold ${variant === 'upcoming' ? 'text-primary' : 'text-ink-muted'}`}
      >
        {formatLaunchDate(launch.date, { timeZone, precision: launch.datePrecision })}
      </time>
      <h3 className="m-0 text-lg leading-snug font-bold group-hover:text-primary">{title}</h3>
      {details && <p className="m-0 text-sm text-ink-soft">{details}</p>}
      {/* mt-auto: numa grade, os cartões têm a mesma altura e o selo fica alinhado no rodapé de todos. */}
      <StatusBadge status={launch.status} className="mt-auto" />
    </Link>
  );
}
