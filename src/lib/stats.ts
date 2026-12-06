/** Ganzzahl mit Tausendertrenner (DE: Punkt, EN: Komma), ohne Intl, damit das Ergebnis stabil bleibt. */
export function formatCount(n: number, lang: 'de' | 'en'): string {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'de' ? '.' : ',');
}

/** Kalenderjahr (UTC) minus Startjahr. */
export function yearsSinceYear(startYear: number, now: Date): number {
  return Math.max(0, now.getUTCFullYear() - startYear);
}

export interface DateParts {
  year: number;
  month: number; // 1–12
  day: number;
}

/** Vollendete Jahre seit einem Stichtag (UTC); nie negativ. */
export function completedYearsSince(start: DateParts, now: Date): number {
  let years = now.getUTCFullYear() - start.year;
  const month = now.getUTCMonth() + 1;
  if (month < start.month || (month === start.month && now.getUTCDate() < start.day)) years -= 1;
  return Math.max(0, years);
}
