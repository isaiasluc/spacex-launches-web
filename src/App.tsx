import { Outlet, Route, Routes } from 'react-router';
import { PageLayout } from './components/templates';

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
        <Route index element={<p className="text-ink-soft">Página inicial em construção.</p>} />
        <Route path="*" element={<p className="text-ink-soft">Página não encontrada.</p>} />
      </Route>
    </Routes>
  );
}
