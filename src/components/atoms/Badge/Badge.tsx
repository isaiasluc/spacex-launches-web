import type { ReactNode } from 'react';
import type { StatusTone } from '../../../utils/status';

/**
 * Classes completas por tom. O Tailwind só gera as classes que encontra escritas por inteiro no código,
 * então nada de montar `bg-${tone}-bg` dinamicamente.
 */
const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  danger: 'bg-danger-bg text-danger-fg',
  neutral: 'bg-neutral-bg text-neutral-fg',
};

export interface BadgeProps {
  tone?: StatusTone;
  children: ReactNode;
  className?: string;
}

/** Selo pequeno e arredondado (átomo). */
export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center self-start rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
