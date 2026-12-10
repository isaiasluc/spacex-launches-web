import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

/** QueryClient novo por teste, sem espera entre tentativas, para os testes não dividirem cache. */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retryDelay: 0, gcTime: Infinity },
    },
  });
}

export function createQueryWrapper(client = createTestQueryClient()) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { client, Wrapper };
}
