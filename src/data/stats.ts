import { completedYearsSince, yearsSinceYear } from '../lib/stats.ts';

/*
  Kennzahlen der Startseite. Nur diese vier Werte, keine weiteren erfinden.

  - Jahre bei smartpoint: seit 2009 (Beleg: LinkedIn „Mar 2009“), beim Build aus dem Jahr berechnet.
  - Jahre an der HTL Leonding: seit September 2017 (Beleg: LinkedIn „Sep 2017“), vollendete Jahre
    mit Stichtag 1. September, beim Build berechnet.
  - Öffentliche eigene Repos ohne Forks: 182 (Inventar, GitHub-API), Stand Dezember 2026.
  - Contributions seit 2018: 4076, öffentlich und privat gezählt (GraphQL `contributionsCollection`,
    Summe 2018 bis 5. Dezember 2026), Stand Dezember 2026.
  Der wöchentliche Cron baut die Seite neu; so bleiben die berechneten Jahre aktuell.
*/
export const STATS_AS_OF = '12/2026';
export const PUBLIC_REPOS = 182;
export const CONTRIBUTIONS_SINCE_2018 = 4076;

export interface Stat {
  id: 'smartpoint' | 'htl' | 'repos' | 'contributions';
  value: number;
  label: { de: string; en: string };
}

export function buildStats(now: Date = new Date()): Stat[] {
  return [
    {
      id: 'smartpoint',
      value: yearsSinceYear(2009, now),
      label: { de: 'Jahre bei smartpoint', en: 'Years at smartpoint' },
    },
    {
      id: 'htl',
      value: completedYearsSince({ year: 2017, month: 9, day: 1 }, now),
      label: { de: 'Jahre an der HTL Leonding', en: 'Years at HTL Leonding' },
    },
    {
      id: 'repos',
      value: PUBLIC_REPOS,
      label: { de: 'Öffentliche eigene Repos (ohne Forks)', en: 'Public own repos (no forks)' },
    },
    {
      id: 'contributions',
      value: CONTRIBUTIONS_SINCE_2018,
      label: {
        de: 'Contributions seit 2018 (öffentlich + privat)',
        en: 'Contributions since 2018 (public + private)',
      },
    },
  ];
}
