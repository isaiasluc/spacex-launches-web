import type { Launch } from '../api/types';

/**
 * Título curto do lançamento: o nome da missão.
 * A LL2 nomeia como "Foguete | Missão" (ex.: "Falcon 9 Block 5 | NROL-105"); o foguete já aparece em outro lugar.
 */
export function getLaunchTitle(launch: Pick<Launch, 'name' | 'mission'>): string {
  if (launch.mission?.name) return launch.mission.name;
  const afterPipe = launch.name.split('|')[1]?.trim();
  return afterPipe || launch.name;
}

/** Local curto: primeiro trecho do local da plataforma. "Vandenberg SFB, CA, USA" → "Vandenberg SFB". */
export function getShortLocation(launch: Pick<Launch, 'launchpad'>): string | null {
  const location = launch.launchpad?.location ?? launch.launchpad?.name;
  return location?.split(',')[0]?.trim() || null;
}
