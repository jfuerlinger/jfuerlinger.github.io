export interface RepoMeta {
  language: string | null;
  pushedAt: string;
  license: string | null;
  archived: boolean;
}

export interface MetaFile {
  fetchedAt: string;
  repos: Record<string, RepoMeta>;
}

/** Ergebnis eines einzelnen GET /repos/{owner}/{repo}. */
export type FetchResult =
  | { status: 'ok'; data: unknown }
  | { status: 'missing' }
  | { status: 'unavailable'; reason: string };

export interface RepoValidation {
  errors: string[];
  meta?: RepoMeta;
}

/** Prüft eine API-Antwort: öffentlich, kein Fork, passender Name. Gibt nur freigegebene Felder zurück (keine Sterne). */
export function validateRepoResponse(repo: string, data: unknown): RepoValidation {
  if (data === null || data === undefined) {
    return { errors: [`${repo}: Repo nicht gefunden.`] };
  }
  const d = data as Record<string, any>;
  const errors: string[] = [];
  if (typeof d.full_name !== 'string' || d.full_name.toLowerCase() !== repo.toLowerCase()) {
    errors.push(`${repo}: Antwort gehört zu einem anderen Repo (${String(d.full_name)}).`);
  }
  if (d.private !== false) errors.push(`${repo}: Repo ist privat oder Sichtbarkeit unbekannt.`);
  if (d.fork !== false) errors.push(`${repo}: Repo ist ein Fork oder Fork-Status unbekannt.`);
  if (typeof d.pushed_at !== 'string') errors.push(`${repo}: pushed_at fehlt.`);
  if (errors.length > 0) return { errors };
  return {
    errors,
    meta: {
      language: typeof d.language === 'string' ? d.language : null,
      pushedAt: d.pushed_at,
      license: typeof d.license?.spdx_id === 'string' ? d.license.spdx_id : null,
      archived: d.archived === true,
    },
  };
}

export interface MergeResult {
  meta?: MetaFile;
  errors: string[];
  warnings: string[];
}

/**
 * Führt API-Ergebnisse und den letzten meta.json-Stand zusammen.
 * Nur bei API-Ausfall (nicht bei 404, privat, Fork) wird auf den letzten Stand zurückgefallen.
 */
export function mergeMeta(
  repos: string[],
  results: Record<string, FetchResult | undefined>,
  previous: MetaFile | null,
  now: string,
): MergeResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const out: Record<string, RepoMeta> = {};
  let fresh = 0;

  for (const repo of repos) {
    const result = results[repo];
    if (!result) {
      errors.push(`${repo}: kein Abrufergebnis vorhanden.`);
    } else if (result.status === 'missing') {
      errors.push(...validateRepoResponse(repo, null).errors);
    } else if (result.status === 'ok') {
      const v = validateRepoResponse(repo, result.data);
      errors.push(...v.errors);
      if (v.meta) {
        out[repo] = v.meta;
        fresh += 1;
      }
    } else {
      const old = previous?.repos[repo];
      if (old) {
        out[repo] = old;
        warnings.push(`${repo}: API nicht verfügbar (${result.reason}), nutze letzten Stand.`);
      } else {
        errors.push(`${repo}: API nicht verfügbar (${result.reason}) und kein früherer Stand vorhanden.`);
      }
    }
  }

  if (errors.length > 0) return { errors, warnings };
  const fetchedAt = fresh > 0 || !previous ? now : previous.fetchedAt;
  return { meta: { fetchedAt, repos: out }, errors, warnings };
}
