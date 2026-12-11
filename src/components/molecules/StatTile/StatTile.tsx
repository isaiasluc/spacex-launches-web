export interface StatTileProps {
  label: string;
  /** Valor já formatado, ex.: "70 m". Sem valor, mostra "—". */
  value: string | null;
}

/** Bloco com um número em destaque e o rótulo em cima (molécula), ex.: "Altura / 70 m". */
export function StatTile({ label, value }: StatTileProps) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-page p-4">
      <dt className="text-[13px] text-ink-muted">{label}</dt>
      <dd className="m-0 text-xl font-extrabold text-ink sm:text-2xl">{value ?? '—'}</dd>
    </div>
  );
}
