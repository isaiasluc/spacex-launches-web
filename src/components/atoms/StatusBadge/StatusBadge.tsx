import type { LaunchStatus } from '../../../api/types';
import { getStatusInfo } from '../../../utils/status';
import { Badge } from '../Badge';

export interface StatusBadgeProps {
  status: LaunchStatus | null | undefined;
  className?: string;
}

/** Selo com o status do lançamento em português, ex.: "Confirmado", "A confirmar", "Sucesso". */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { label, tone } = getStatusInfo(status);
  return (
    <Badge tone={tone} className={className}>
      <span className="sr-only">Status: </span>
      {label}
    </Badge>
  );
}
