import type { Launch, LaunchDetail, LaunchDetailResponse, LaunchList } from '../api/types';

/**
 * Dados de exemplo no formato exato da spacex-launches-api, para os testes.
 * `satisfies` faz o TypeScript conferir cada campo contra os tipos sem perder os valores literais.
 */

export const launchDetail = {
  id: '204d06d4-dc38-4551-9f8b-129db30504c5',
  name: 'Falcon 9 Block 5 | NROL-105',
  status: { name: 'To Be Confirmed', abbrev: 'TBC' },
  date: '2026-12-13T00:20:00Z',
  window: { start: '2026-12-13T00:20:00Z', end: '2026-12-13T04:20:00Z' },
  rocket: 'Falcon 9 Block 5',
  mission: {
    name: 'NROL-105',
    type: 'Government/Top Secret',
    description: 'Classified payload for the National Reconnaissance Office.',
    orbit: 'Polar Orbit',
    agencies: ['United States Space Force'],
  },
  launchpad: {
    name: 'Space Launch Complex 4E',
    location: 'Vandenberg SFB, CA, USA',
    mapUrl: 'https://maps.example.com/slc-4e',
    latitude: 34.632,
    longitude: -120.611,
    mapImage: 'https://example.com/slc-4e-map.jpg',
  },
  image: 'https://example.com/f9.jpg',
  thumbnail: 'https://example.com/f9_thumb.jpg',
  webcast: { live: false, urls: ['https://www.youtube.com/watch?v=example'] },
  lastUpdated: '2026-12-09T18:02:11Z',
  datePrecision: 'Minute',
  probability: 90,
  weatherConcerns: 'Cumulus clouds',
  failReason: null,
  rocketDetails: {
    name: 'Falcon 9 Block 5',
    description: 'Falcon 9 is a two-stage rocket designed and manufactured by SpaceX.',
    manufacturer: 'SpaceX',
    reusable: true,
    heightMeters: 70,
    diameterMeters: 3.65,
    launchMassTonnes: 549,
    leoCapacityKg: 22800,
    gtoCapacityKg: 8300,
    launchCostUsd: 52000000,
    maidenFlight: '2018-05-11',
    wikiUrl: 'https://en.wikipedia.org/wiki/Falcon_9',
  },
  boosters: [
    {
      serialNumber: 'B1081',
      type: 'Core',
      flightNumber: 12,
      reused: true,
      landing: {
        attempt: true,
        success: null,
        location: 'Of Course I Still Love You',
        locationAbbrev: 'OCISLY',
        type: 'Autonomous Spaceport Drone Ship',
        description: 'The booster will land on the drone ship.',
        downrangeKm: 574,
      },
    },
  ],
} satisfies LaunchDetail;

/** Garantia de contrato: um detalhe pode ir para qualquer componente que recebe Launch (ex.: o cartão). */
export const launchDetailAsLaunch: Launch = launchDetail;

export const upcomingLaunches = [
  {
    id: launchDetail.id,
    name: launchDetail.name,
    status: launchDetail.status,
    date: launchDetail.date,
    window: launchDetail.window,
    rocket: launchDetail.rocket,
    mission: {
      name: 'NROL-105',
      type: 'Government/Top Secret',
      description: 'Classified payload for the National Reconnaissance Office.',
      orbit: 'Polar Orbit',
    },
    launchpad: { name: 'Space Launch Complex 4E', location: 'Vandenberg SFB, CA, USA', mapUrl: null },
    image: launchDetail.image,
    thumbnail: launchDetail.thumbnail,
    webcast: { live: false, urls: [] },
  },
  {
    id: 'b1f9a1d2-0000-4000-8000-000000000002',
    name: 'Falcon Heavy | Exemplo',
    status: { name: 'To Be Determined', abbrev: 'TBD' },
    date: '2027-01-10T00:00:00Z',
    window: { start: null, end: null },
    rocket: 'Falcon Heavy',
    mission: null,
    launchpad: null,
    image: null,
    thumbnail: null,
    webcast: { live: false, urls: [] },
  },
] satisfies Launch[];

export const pastLaunches = [
  {
    id: 'c2e8b3f4-0000-4000-8000-000000000101',
    name: 'Falcon 9 Block 5 | Starlink Group 10-30',
    status: { name: 'Launch Successful', abbrev: 'Success' },
    date: '2026-12-08T02:10:00Z',
    window: { start: '2026-12-08T02:10:00Z', end: '2026-12-08T06:10:00Z' },
    rocket: 'Falcon 9 Block 5',
    mission: { name: 'Starlink Group 10-30', type: 'Communications', description: null, orbit: 'Low Earth Orbit' },
    launchpad: { name: 'Space Launch Complex 40', location: 'Cape Canaveral SFS, FL, USA', mapUrl: null },
    image: null,
    thumbnail: null,
    webcast: { live: false, urls: [] },
  },
  {
    id: 'c2e8b3f4-0000-4000-8000-000000000102',
    name: 'Falcon 9 Block 5 | Exemplo com falha',
    status: { name: 'Launch Failure', abbrev: 'Failure' },
    date: '2026-12-01T12:00:00Z',
    window: { start: null, end: null },
    rocket: 'Falcon 9 Block 5',
    mission: null,
    launchpad: null,
    image: null,
    thumbnail: null,
    webcast: { live: false, urls: [] },
  },
] satisfies Launch[];

const meta = { cachedAt: '2026-12-10T17:40:00.000Z', stale: false };

export const upcomingList = { data: upcomingLaunches, meta: { ...meta, count: upcomingLaunches.length } } satisfies LaunchList;
export const pastList = { data: pastLaunches, meta: { ...meta, count: pastLaunches.length } } satisfies LaunchList;
export const launchDetailResponse = { data: launchDetail, meta } satisfies LaunchDetailResponse;
