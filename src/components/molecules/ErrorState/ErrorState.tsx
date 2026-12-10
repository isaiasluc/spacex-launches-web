import { describeApiError } from '../../../api/errors';
import { Button } from '../../atoms';

export interface ErrorStateProps {
  error: unknown;
  /** Com onRetry, mostra o botão "Tentar de novo". */
  onRetry?: () => void;
  className?: string;
}

/** Mensagem de erro amigável, a partir do ApiError, com botão para tentar de novo (molécula). */
export function ErrorState({ error, onRetry, className = '' }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 ${className}`}
    >
      <p className="m-0 text-[15px] text-ink-soft">{describeApiError(error)}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
