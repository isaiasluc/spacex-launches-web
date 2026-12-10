import { Link, useLocation } from 'react-router';

/** Seções da página inicial que o menu leva. Os ids são definidos no HomeTemplate. */
const NAV_ITEMS = [
  { hash: '#proximos', label: 'Próximos' },
  { hash: '#passados', label: 'Passados' },
] as const;

/**
 * Cabeçalho do site (organismo): marca e menu.
 * O item ativo é o da seção na URL; na página inicial sem hash, "Próximos". Fora da inicial, nenhum.
 */
export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const activeHash = pathname === '/' ? hash || '#proximos' : null;

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-[18px] sm:px-10">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-ink no-underline">
          SpaceX Launches
        </Link>

        <nav aria-label="Seções">
          <ul className="m-0 flex list-none gap-2 p-0">
            {NAV_ITEMS.map(({ hash: itemHash, label }) => {
              const active = activeHash === itemHash;
              return (
                <li key={itemHash}>
                  <Link
                    to={{ pathname: '/', hash: itemHash }}
                    aria-current={active ? 'location' : undefined}
                    className={`inline-flex min-h-11 items-center rounded-lg px-3.5 text-[15px] font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      active ? 'bg-primary-soft text-primary' : 'text-ink-soft hover:bg-page hover:text-ink'
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
