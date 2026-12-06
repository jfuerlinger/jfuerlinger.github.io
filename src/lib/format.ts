import type { RepoMeta } from './meta.ts';

/** `2025-03-04T10:00:00Z` wird zu `03/2025` (UTC). */
export function formatUpdated(pushedAt: string): string {
  const d = new Date(pushedAt);
  return `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
}

/** Zeile „Sprache · zuletzt aktualisiert MM/JJJJ“. */
export function metaLine(meta: RepoMeta, lang: 'de' | 'en'): string {
  const label = lang === 'de' ? 'zuletzt aktualisiert' : 'last updated';
  const updated = `${label} ${formatUpdated(meta.pushedAt)}`;
  return meta.language ? `${meta.language} · ${updated}` : updated;
}
