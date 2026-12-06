import { describe, expect, it } from 'vitest';
import { validateAllowlist } from './allowlist.ts';

const valid = {
  repo: 'jfuerlinger/beispiel',
  group: 'projects',
  order: 1,
  title: 'Beispiel',
  summary: { de: 'Ein Satz.', en: 'One sentence.' },
  tech: ['C#'],
};

describe('validateAllowlist', () => {
  it('akzeptiert einen gültigen Eintrag', () => {
    const result = validateAllowlist([valid]);
    expect(result.errors).toEqual([]);
    expect(result.projects).toHaveLength(1);
  });

  it('verlangt eine Liste', () => {
    expect(validateAllowlist({}).errors).not.toEqual([]);
  });

  it.each([
    ['repo', { ...valid, repo: undefined }],
    ['title', { ...valid, title: '' }],
    ['summary.de', { ...valid, summary: { en: 'x' } }],
    ['summary.en', { ...valid, summary: { de: 'x', en: '  ' } }],
    ['tech', { ...valid, tech: [] }],
    ['order', { ...valid, order: 'eins' }],
  ])('meldet fehlendes Pflichtfeld %s', (field, entry) => {
    const { errors } = validateAllowlist([entry]);
    expect(errors.join('\n')).toContain(field);
  });

  it('erlaubt nur Repos von jfuerlinger/', () => {
    const { errors } = validateAllowlist([{ ...valid, repo: 'andere/beispiel' }]);
    expect(errors.join('\n')).toContain('jfuerlinger/');
  });

  it('lehnt verschachtelte oder leere Repo-Namen ab', () => {
    expect(validateAllowlist([{ ...valid, repo: 'jfuerlinger/' }]).errors).not.toEqual([]);
    expect(validateAllowlist([{ ...valid, repo: 'jfuerlinger/a/b' }]).errors).not.toEqual([]);
  });

  it('lehnt unbekannte Gruppen ab und akzeptiert teaching', () => {
    expect(validateAllowlist([{ ...valid, group: 'misc' }]).errors).not.toEqual([]);
    expect(validateAllowlist([{ ...valid, group: 'teaching' }]).errors).toEqual([]);
  });

  it('lehnt doppelte Repos ab (ohne Beachtung der Schreibweise)', () => {
    const { errors } = validateAllowlist([valid, { ...valid, repo: 'jfuerlinger/Beispiel', order: 2 }]);
    expect(errors.join('\n')).toMatch(/doppelt/);
  });

  it('erlaubt optional eine Projektseite nur auf der eigenen Domain', () => {
    const page = 'https://jfuerlinger.github.io/beispiel/';
    const ok = validateAllowlist([{ ...valid, page }]);
    expect(ok.errors).toEqual([]);
    expect(ok.projects[0].page).toBe(page);
    expect(validateAllowlist([valid]).projects[0]).not.toHaveProperty('page');
    expect(validateAllowlist([{ ...valid, page: 'https://example.org/x/' }]).errors.join('\n')).toContain('page');
  });
});

describe('language-Überschreibung', () => {
  const base = { repo: 'jfuerlinger/x', group: 'projects', order: 1, title: 'X', summary: { de: 'a', en: 'b' }, tech: ['A'] };
  it('übernimmt eine optionale Sprache', () => {
    const r = validateAllowlist([{ ...base, language: 'C#' }]);
    expect(r.errors).toEqual([]);
    expect(r.projects[0].language).toBe('C#');
  });
  it('lehnt eine leere Sprache ab', () => {
    expect(validateAllowlist([{ ...base, language: ' ' }]).errors).not.toEqual([]);
  });
});
