import { Link, Route, Routes } from 'react-router';

/** Casca da aplicação: cabeçalho e rotas. As páginas entram nos próximos passos. */
export function App() {
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-10 py-[18px]">
          <Link to="/" className="text-xl font-extrabold tracking-tight text-ink no-underline">
            SpaceX Launches
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-10 py-10">
        <Routes>
          <Route path="/" element={<p className="text-ink-soft">Página inicial em construção.</p>} />
          <Route path="*" element={<p className="text-ink-soft">Página não encontrada.</p>} />
        </Routes>
      </main>
    </>
  );
}
