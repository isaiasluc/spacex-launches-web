import type { ReactNode } from 'react';

export interface InfoItemProps {
  label: string;
  children: ReactNode;
}

/** Par rótulo e valor, ex.: "Data" / "12 dez · 21:20" (molécula). Use dentro de um <dl>. */
export function InfoItem({ label, children }: InfoItemProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="m-0 text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}
