/** Rodapé do site (organismo): de onde vêm os dados. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-5 py-6 text-sm text-ink-muted sm:px-10">
        <p className="m-0">
          Dados da{' '}
          <a href="https://thespacedevs.com/llapi" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:text-primary-strong">
            Launch Library 2
          </a>{' '}
          (The Space Devs).
        </p>
        <p className="m-0">Projeto independente, sem vínculo com a SpaceX.</p>
      </div>
    </footer>
  );
}
