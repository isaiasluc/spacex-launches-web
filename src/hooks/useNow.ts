import { useEffect, useState } from 'react';

/**
 * Hora atual que se atualiza sozinha a cada `intervalMs` (padrão: 1 minuto).
 * Usado no "Faltam..." do destaque, que mostra até minutos.
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
