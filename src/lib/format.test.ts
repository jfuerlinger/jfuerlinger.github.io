import { describe, expect, it } from 'vitest';
import { formatUpdated, metaLine, metaParts } from './format.ts';

describe('formatUpdated', () => {
  it('formatiert als MM/JJJJ', () => {
    expect(formatUpdated('2025-03-04T10:00:00Z')).toBe('03/2025');
  });

  it('rechnet in UTC, nicht in der lokalen Zeitzone', () => {
    expect(formatUpdated('2025-12-31T23:30:00Z')).toBe('12/2025');
  });
});

describe('metaLine', () => {
  const meta = { language: 'Rust', pushedAt: '2024-11-02T08:00:00Z', license: 'MIT', archived: false };

  it('zeigt Sprache und Stand auf Deutsch', () => {
    expect(metaLine(meta, 'de')).toBe('Rust · zuletzt aktualisiert 11/2024');
  });

  it('zeigt Sprache und Stand auf Englisch', () => {
    expect(metaLine(meta, 'en')).toBe('Rust · last updated 11/2024');
  });

  it('lässt eine unbekannte Sprache weg', () => {
    expect(metaLine({ ...meta, language: null }, 'de')).toBe('zuletzt aktualisiert 11/2024');
  });
});

describe('metaParts', () => {
  const meta = { language: 'Rust', pushedAt: '2024-11-02T08:00:00Z', license: 'MIT', archived: false };

  it('trennt Sprache und Stand (de)', () => {
    expect(metaParts(meta, 'de')).toEqual({ language: 'Rust', updated: 'zuletzt aktualisiert 11/2024' });
  });

  it('trennt Sprache und Stand (en)', () => {
    expect(metaParts(meta, 'en')).toEqual({ language: 'Rust', updated: 'last updated 11/2024' });
  });

  it('liefert null, wenn keine Sprache bekannt ist', () => {
    expect(metaParts({ ...meta, language: null }, 'de').language).toBeNull();
  });
});
