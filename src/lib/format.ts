import type { RepoMeta } from './meta.ts';

/** `2025-03-04T10:00:00Z` wird zu `03/2025` (UTC). */
export function formatUpdated(pushedAt: string): string {
  const d = new Date(pushedAt);
  return `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
}

/** Teile der Meta-Angabe getrennt: Sprache (falls bekannt) und „zuletzt aktualisiert MM/JJJJ“. */
export function metaParts(meta: RepoMeta, lang: 'de' | 'en'): { language: string | null; updated: string } {
  const label = lang === 'de' ? 'zuletzt aktualisiert' : 'last updated';
  return { language: meta.language || null, updated: `${label} ${formatUpdated(meta.pushedAt)}` };
}

/** Zeile „Sprache · zuletzt aktualisiert MM/JJJJ“. */
export function metaLine(meta: RepoMeta, lang: 'de' | 'en'): string {
  const { language, updated } = metaParts(meta, lang);
  return language ? `${language} · ${updated}` : updated;
}
