import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  /** Ação para sair do estado, ex.: um ButtonLink para a página inicial. */
  action?: ReactNode;
  /** Nível do título. Use 1 quando o estado ocupa a página inteira. Padrão: 2. */
  headingLevel?: 1 | 2;
}

/** Mensagem de "não há nada aqui" com uma saída (molécula): página ou lançamento não encontrado. */
export function EmptyState({ title, description, action, headingLevel = 2 }: EmptyStateProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-8">
      <Heading className="m-0 text-2xl font-extrabold">{title}</Heading>
      {description && <p className="m-0 max-w-[560px] text-[15px] leading-relaxed text-ink-soft">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
