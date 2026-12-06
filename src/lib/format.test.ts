import { describe, expect, it } from 'vitest';
import { formatUpdated, metaLine } from './format.ts';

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
