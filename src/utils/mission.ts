/** Tipos de missão da LL2 (mission.type) → português. Chave em minúsculas: a LL2 varia a caixa (ex.: "Top Secret"/"Top secret"). */
const MISSION_TYPE_PT: Record<string, string> = {
  'astrophysics': 'Astrofísica',
  'communications': 'Comunicações',
  'dedicated rideshare': 'Compartilhamento de carga dedicado',
  'earth science': 'Ciências da Terra',
  'government/top secret': 'Governamental/Sigiloso',
  'heliophysics': 'Heliofísica',
  'human exploration': 'Exploração humana',
  'lunar exploration': 'Exploração lunar',
  'navigation': 'Navegação',
  'planetary science': 'Ciência planetária',
  'resupply': 'Reabastecimento',
  'rideshare': 'Compartilhamento de carga',
  'robotic exploration': 'Exploração robótica',
  'space station': 'Estação espacial',
  'suborbital': 'Suborbital',
  'technology': 'Tecnologia',
  'test flight': 'Voo de teste',
  'tourism': 'Turismo',
  'unknown': 'Desconhecido',
};

/** Tipo desconhecido mostra o texto original da API, para nunca sumir da tela. */
export function getMissionTypeLabel(type: string): string {
  return MISSION_TYPE_PT[type.trim().toLowerCase()] ?? type;
}
