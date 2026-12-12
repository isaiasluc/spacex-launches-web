import '@fontsource-variable/manrope';
import './index.css';

import { PostHogProvider } from '@posthog/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { initContentsquare } from './analytics/contentsquare';
import { initPostHog, posthog } from './analytics/posthog';

initPostHog();
initContentsquare();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A API já guarda cache de 10 min; no front, 1 min evita refazer a chamada a cada troca de tela.
      staleTime: 60_000,
      // Novas tentativas são definidas por query (shouldRetry em src/api/queries.ts).
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Dá acesso ao PostHog (flags e eventos) aos componentes, pelos hooks de @posthog/react. */}
    <PostHogProvider client={posthog}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </PostHogProvider>
  </StrictMode>,
);
