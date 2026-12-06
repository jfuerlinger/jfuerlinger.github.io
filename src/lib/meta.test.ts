import { describe, expect, it } from 'vitest';
import { mergeMeta, validateRepoResponse, type FetchResult, type MetaFile } from './meta.ts';

const api = {
  full_name: 'jfuerlinger/beispiel',
  private: false,
  fork: false,
  archived: false,
  language: 'C#',
  pushed_at: '2025-03-04T10:00:00Z',
  license: { spdx_id: 'MIT' },
  stargazers_count: 7,
};

describe('validateRepoResponse', () => {
  it('liefert für ein öffentliches Repo nur die freigegebenen Felder', () => {
    expect(validateRepoResponse('jfuerlinger/beispiel', api)).toEqual({
      errors: [],
      meta: { language: 'C#', pushedAt: '2025-03-04T10:00:00Z', license: 'MIT', archived: false },
    });
  });

  it('übernimmt keine Sterne', () => {
    const { meta } = validateRepoResponse('jfuerlinger/beispiel', api);
    expect(meta).not.toHaveProperty('stars');
    expect(meta).not.toHaveProperty('stargazers_count');
  });

  it('setzt fehlende Sprache und Lizenz auf null', () => {
    const { meta } = validateRepoResponse('jfuerlinger/beispiel', { ...api, language: null, license: null });
    expect(meta).toMatchObject({ language: null, license: null });
  });

  it('meldet private Repos als Fehler ohne Metadaten', () => {
    const result = validateRepoResponse('jfuerlinger/beispiel', { ...api, private: true });
    expect(result.errors.join('\n')).toMatch(/privat/);
    expect(result.meta).toBeUndefined();
  });

  it('meldet Forks als Fehler', () => {
    const result = validateRepoResponse('jfuerlinger/beispiel', { ...api, fork: true });
    expect(result.errors.join('\n')).toMatch(/Fork/);
    expect(result.meta).toBeUndefined();
  });

  it('meldet fehlende Repos (null) als Fehler', () => {
    const result = validateRepoResponse('jfuerlinger/beispiel', null);
    expect(result.errors.join('\n')).toMatch(/nicht gefunden/);
  });

  it('meldet ein Repo mit abweichendem Namen als Fehler', () => {
    const result = validateRepoResponse('jfuerlinger/beispiel', { ...api, full_name: 'jemand/anders' });
    expect(result.errors).not.toEqual([]);
  });
});

const previous: MetaFile = {
  fetchedAt: '2026-01-01T00:00:00.000Z',
  repos: {
    'jfuerlinger/alt': { language: 'Rust', pushedAt: '2024-01-01T00:00:00Z', license: null, archived: false },
    'jfuerlinger/entfernt': { language: 'Go', pushedAt: '2020-01-01T00:00:00Z', license: null, archived: false },
  },
};
const now = '2026-12-06T00:00:00.000Z';

describe('mergeMeta', () => {
  it('übernimmt frische Antworten und setzt fetchedAt', () => {
    const results: Record<string, FetchResult> = {
      'jfuerlinger/beispiel': { status: 'ok', data: api },
    };
    const merged = mergeMeta(['jfuerlinger/beispiel'], results, null, now);
    expect(merged.errors).toEqual([]);
    expect(merged.warnings).toEqual([]);
    expect(merged.meta).toEqual({
      fetchedAt: now,
      repos: { 'jfuerlinger/beispiel': { language: 'C#', pushedAt: '2025-03-04T10:00:00Z', license: 'MIT', archived: false } },
    });
  });

  it('fällt bei API-Ausfall auf den letzten Stand zurück und warnt', () => {
    const results: Record<string, FetchResult> = {
      'jfuerlinger/alt': { status: 'unavailable', reason: 'HTTP 403 (Rate-Limit)' },
    };
    const merged = mergeMeta(['jfuerlinger/alt'], results, previous, now);
    expect(merged.errors).toEqual([]);
    expect(merged.warnings.join('\n')).toContain('jfuerlinger/alt');
    expect(merged.meta?.repos['jfuerlinger/alt']).toEqual(previous.repos['jfuerlinger/alt']);
    expect(merged.meta?.fetchedAt).toBe(previous.fetchedAt);
  });

  it('bricht ab, wenn bei Ausfall kein früherer Stand existiert', () => {
    const results: Record<string, FetchResult> = {
      'jfuerlinger/neu': { status: 'unavailable', reason: 'Netzwerkfehler' },
    };
    const merged = mergeMeta(['jfuerlinger/neu'], results, previous, now);
    expect(merged.errors.join('\n')).toContain('jfuerlinger/neu');
    expect(merged.meta).toBeUndefined();
  });

  it('nutzt bei 404 keinen Fallback, sondern bricht ab', () => {
    const results: Record<string, FetchResult> = { 'jfuerlinger/alt': { status: 'missing' } };
    const merged = mergeMeta(['jfuerlinger/alt'], results, previous, now);
    expect(merged.errors.join('\n')).toMatch(/nicht gefunden/);
    expect(merged.meta).toBeUndefined();
  });

  it('bricht bei privaten Repos ab, auch wenn ein alter Stand existiert', () => {
    const results: Record<string, FetchResult> = {
      'jfuerlinger/alt': { status: 'ok', data: { ...api, full_name: 'jfuerlinger/alt', private: true } },
    };
    const merged = mergeMeta(['jfuerlinger/alt'], results, previous, now);
    expect(merged.errors.join('\n')).toMatch(/privat/);
    expect(merged.meta).toBeUndefined();
  });

  it('bricht ab, wenn zu einem Allowlist-Eintrag kein Ergebnis vorliegt', () => {
    const merged = mergeMeta(['jfuerlinger/beispiel'], {}, null, now);
    expect(merged.errors).not.toEqual([]);
  });

  it('behält nur Allowlist-Einträge', () => {
    const results: Record<string, FetchResult> = {
      'jfuerlinger/beispiel': { status: 'ok', data: api },
    };
    const merged = mergeMeta(['jfuerlinger/beispiel'], results, previous, now);
    expect(Object.keys(merged.meta?.repos ?? {})).toEqual(['jfuerlinger/beispiel']);
  });
});
