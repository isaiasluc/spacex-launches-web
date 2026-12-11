import { Outlet, Route, Routes } from 'react-router';
import { PageLayout } from './components/templates';
import { LaunchesPage } from './pages';

/** Rotas da aplicação. Todas as páginas ficam dentro do PageLayout (cabeçalho, conteúdo, rodapé). */
export function App() {
  return (
    <Routes>
      <Route
        element={
          <PageLayout>
            <Outlet />
          </PageLayout>
        }
      >
        {/* key: ao trocar de página, o React monta uma página nova em vez de reaproveitar o estado da anterior */}
        <Route index element={<LaunchesPage key="upcoming" kind="upcoming" />} />
        <Route path="past" element={<LaunchesPage key="past" kind="past" />} />
        <Route path="*" element={<p className="text-ink-soft">Página não encontrada.</p>} />
      </Route>
    </Routes>
  );
}
