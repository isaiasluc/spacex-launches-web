import type { Launch, LaunchDetail, LaunchDetailResponse, LaunchList } from '../api/types';

/**
 * Dados de exemplo para os testes, copiados de respostas reais da spacex-launches-api
 * (LL2 de desenvolvimento, dezembro de 2026). Só as descrições longas foram encurtadas.
 * `satisfies` faz o TypeScript conferir cada campo contra os tipos sem perder os valores literais.
 */

/** Próximo lançamento (GET /launches/:id): sem transmissão e com o booster ainda não definido. */
export const launchDetail = {
  id: '204d06d4-dc38-4551-9f8b-129db30504c5',
  name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")',
  date: '2026-12-13T00:20:00Z',
  datePrecision: 'Minute',
  window: {
    start: '2026-12-13T00:20:00Z',
    end: '2026-12-13T04:20:00Z',
  },
  status: {
    abbrev: 'TBC',
    name: 'To Be Confirmed',
  },
  rocket: 'Falcon 9 Block 5',
  mission: {
    name: 'USSF-xxx ("TH-4")',
    description: 'Note: USSF official designation is TBD.\r\n\r\nA classified mission for the United States Space Force, possibly with a batch…',
    type: 'Government/Top Secret',
    orbit: 'Polar Orbit',
  },
  launchpad: {
    name: 'Space Launch Complex 4E',
    location: 'Vandenberg SFB, CA, USA',
  },
  image: {
    url: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_liftof_image_20260816171423.jpg',
    thumbnail: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_liftof_image_thumbnail_20260816171423.jpeg',
  },
  webcastLive: false,
  failReason: null,
  webcasts: [],
  links: [],
  timeline: [],
  patch: null,
  booster: {
    serial: null,
    flightNumber: null,
    reused: null,
    landing: {
      attempt: true,
      success: null,
      type: 'ASDS',
      location: 'OCISLY',
    },
  },
  rocketSpecs: {
    description: 'Falcon 9 is a two-stage rocket designed and manufactured by SpaceX for the reliable and safe transport of satellites and…',
    reusable: true,
    lengthM: 70,
    diameterM: 3.65,
    launchMassT: 549,
    thrustKN: 7607,
    leoCapacityKg: 22800,
    gtoCapacityKg: 8300,
  },
  updates: [
    {
      comment: 'Added launch.',
      createdAt: '2026-12-02T20:04:00Z',
      url: 'https://forum.nasaspaceflight.com/index.php?topic=66647.msg2846287#msg2846287',
    },
  ],
} satisfies LaunchDetail;

/** Lançamento com transmissão, links, patch e booster definido (GET /launches/:id). */
export const launchDetailWithBooster = {
  id: '8fca9e92-5fe8-405e-8713-a4c9ccff9c95',
  name: 'Falcon 9 Block 5 | NROL-53',
  date: '2026-12-10T14:01:00Z',
  datePrecision: 'Minute',
  window: {
    start: '2026-12-10T14:01:00Z',
    end: '2026-12-10T15:21:00Z',
  },
  status: {
    abbrev: 'Go',
    name: 'Go for Launch',
  },
  rocket: 'Falcon 9 Block 5',
  mission: {
    name: 'NROL-53',
    description: 'Classified payload for the National Reconnaissance Office. It is suspected to be a next-generation radar imaging satelli…',
    type: 'Government/Top Secret',
    orbit: 'Unknown',
  },
  launchpad: {
    name: 'Space Launch Complex 4E',
    location: 'Vandenberg SFB, CA, USA',
  },
  image: {
    url: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_image_20230807133459.jpeg',
    thumbnail: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/255bauto255d__image_thumbnail_20240305193628.jpeg',
  },
  webcastLive: false,
  failReason: null,
  webcasts: [
    {
      title: 'NROL-53 Mission',
      url: 'https://x.com/i/broadcasts/2kEKJMMMkmNnPq',
      type: 'Official Webcast',
      publisher: 'X',
      live: false,
      startTime: '2026-12-10T13:49:00Z',
    },
  ],
  links: [
    {
      title: 'SpaceX',
      url: 'https://www.spacex.com/launches/nrol53',
      type: 'Official Page',
    },
  ],
  timeline: [
    {
      relativeTime: '-PT38M',
      event: 'GO for Prop Load',
      description: 'Launch director verifies go for propellant load',
    },
    {
      relativeTime: '-PT35M',
      event: 'Stage 1 LOX Load',
      description: 'Start of liquid oxygen loading in the first stage',
    },
  ],
  patch: {
    name: 'NROL-53',
    imageUrl: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/mission_patch_images/nrol-53_mission_patch_20261204053553.png',
  },
  booster: {
    serial: 'B1097',
    flightNumber: 15,
    reused: true,
    landing: {
      attempt: true,
      success: null,
      type: 'RTLS',
      location: 'LZ-4',
    },
  },
  rocketSpecs: {
    description: 'Falcon 9 is a two-stage rocket designed and manufactured by SpaceX for the reliable and safe transport of satellites and…',
    reusable: true,
    lengthM: 70,
    diameterM: 3.65,
    launchMassT: 549,
    thrustKN: 7607,
    leoCapacityKg: 22800,
    gtoCapacityKg: 8300,
  },
  updates: [
    {
      comment: 'GO for launch.',
      createdAt: '2026-12-03T17:18:00Z',
      url: 'https://www.spacex.com/launches/nrol53',
    },
  ],
} satisfies LaunchDetail;

/** Garantia de contrato: um detalhe pode ir para qualquer componente que recebe Launch (ex.: o cartão). */
export const launchDetailAsLaunch: Launch = launchDetail;

export const upcomingLaunches = [
  {
  id: '204d06d4-dc38-4551-9f8b-129db30504c5',
  name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")',
  date: '2026-12-13T00:20:00Z',
  datePrecision: 'Minute',
  window: {
    start: '2026-12-13T00:20:00Z',
    end: '2026-12-13T04:20:00Z',
  },
  status: {
    abbrev: 'TBC',
    name: 'To Be Confirmed',
  },
  rocket: 'Falcon 9 Block 5',
  mission: {
    name: 'USSF-xxx ("TH-4")',
    description: 'Note: USSF official designation is TBD.\r\n\r\nA classified mission for the United States Space Force, possibly with a batch…',
    type: 'Government/Top Secret',
    orbit: 'Polar Orbit',
  },
  launchpad: {
    name: 'Space Launch Complex 4E',
    location: 'Vandenberg SFB, CA, USA',
  },
  image: {
    url: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_liftof_image_20260816171423.jpg',
    thumbnail: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_liftof_image_thumbnail_20260816171423.jpeg',
  },
  webcastLive: false,
  failReason: null,
},
  {
  id: 'd3bd7fb2-fac6-49fc-ae52-cee07d2fde67',
  name: 'Falcon Heavy | Griffin Mission One',
  date: '2027-01-06T00:00:00Z',
  datePrecision: 'Day',
  window: {
    start: '2027-01-06T00:00:00Z',
    end: '2027-01-06T00:00:00Z',
  },
  status: {
    abbrev: 'TBD',
    name: 'To Be Determined',
  },
  rocket: 'Falcon Heavy',
  mission: {
    name: 'Griffin Mission One',
    description: 'Demonstration flight of the Astrobotic Griffin lander and its engines, initially contracted for the NASA VIPER (Volatile…',
    type: 'Lunar Exploration',
    orbit: 'Lunar Orbit',
  },
  launchpad: {
    name: 'Launch Complex 39A',
    location: 'Kennedy Space Center, FL, USA',
  },
  image: {
    url: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_heavy_image_20220129192819.jpeg',
    thumbnail: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/255bauto255d__image_thumbnail_20240305193632.jpeg',
  },
  webcastLive: false,
  failReason: null,
},
] satisfies Launch[];

export const pastLaunches = [
  {
  id: '5591cfa3-6336-41ab-a37a-7c57aa28ab5f',
  name: 'Falcon 9 Block 5 | NROL-132',
  date: '2026-12-05T21:00:00Z',
  datePrecision: 'Minute',
  window: {
    start: '2026-12-05T19:48:00Z',
    end: '2026-12-05T23:48:00Z',
  },
  status: {
    abbrev: 'Success',
    name: 'Launch Successful',
  },
  rocket: 'Falcon 9 Block 5',
  mission: {
    name: 'NROL-132',
    description: 'Sixteenth batch of satellites for a reconnaissance satellite constellation built by SpaceX and Northrop Grumman for the…',
    type: 'Government/Top Secret',
    orbit: 'Low Earth Orbit',
  },
  launchpad: {
    name: 'Space Launch Complex 4E',
    location: 'Vandenberg SFB, CA, USA',
  },
  image: {
    url: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_on_slc_image_20261205204358.jpg',
    thumbnail: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/falcon_9_on_slc_image_thumbnail_20261205204359.jpeg',
  },
  webcastLive: false,
  failReason: null,
},
  // Exemplo montado à mão: a LL2 de desenvolvimento não tinha uma falha recente da SpaceX.
  {
  id: 'c2e8b3f4-0000-4000-8000-000000000102',
  name: 'Falcon 9 Block 5 | Exemplo com falha',
  date: '2026-12-01T12:00:00Z',
  datePrecision: 'Minute',
  window: {
    start: null,
    end: null,
  },
  status: {
    abbrev: 'Failure',
    name: 'Launch Failure',
  },
  rocket: 'Falcon 9 Block 5',
  mission: null,
  launchpad: {
    name: 'Space Launch Complex 40',
    location: 'Cape Canaveral SFS, FL, USA',
  },
  image: null,
  webcastLive: false,
  failReason: 'Falha no segundo estágio.',
},
] satisfies Launch[];

const cache = { cachedAt: '2026-12-12T00:39:45.867Z', stale: false };
const listMeta = (count: number) => ({ page: 1, pageSize: 20, total: count, hasMore: false, ...cache });

export const upcomingList = { data: upcomingLaunches, meta: listMeta(upcomingLaunches.length) } satisfies LaunchList;
export const pastList = { data: pastLaunches, meta: listMeta(pastLaunches.length) } satisfies LaunchList;
export const launchDetailResponse = { data: launchDetail, meta: cache } satisfies LaunchDetailResponse;
