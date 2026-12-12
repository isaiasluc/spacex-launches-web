import { Link, NavLink } from 'react-router';
import { useTheme } from '../../../hooks/useTheme';
import { ThemeToggle } from '../../atoms';

const NAV_ITEMS = [
  { to: '/', label: 'Próximos' },
  { to: '/past', label: 'Passados' },
] as const;

/**
 * Cabeçalho do site (organismo): marca, menu com as duas páginas de lançamentos e o botão de tema.
 * No celular: marca centralizada numa linha; menu à esquerda e botão de tema à direita na linha de baixo.
 * O NavLink marca a página atual com aria-current="page"; `end` evita que "/" fique ativo em toda rota.
 */
export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-[18px] sm:px-10">
        <Link to="/" className="w-full text-center text-xl font-extrabold tracking-tight text-ink no-underline sm:w-auto sm:text-left">
          SpaceX Launches
        </Link>

        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
          <nav aria-label="Principal">
            <ul className="m-0 flex list-none gap-2 p-0">
              {NAV_ITEMS.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end
                    className={({ isActive }) =>
                      `inline-flex min-h-11 items-center rounded-lg px-3.5 text-[15px] font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        isActive ? 'bg-primary-soft text-primary' : 'text-ink-soft hover:bg-page hover:text-ink'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </div>
    </header>
  );
}
