import { describe, expect, it } from 'vitest';
import { yearsSinceYear, completedYearsSince, formatCount } from './stats.ts';

describe('formatCount (unabhängig von ICU/Node-Version)', () => {
  it('trennt Tausender mit Punkt (DE) bzw. Komma (EN)', () => {
    expect(formatCount(4076, 'de')).toBe('4.076');
    expect(formatCount(4076, 'en')).toBe('4,076');
    expect(formatCount(182, 'de')).toBe('182');
    expect(formatCount(1234567, 'en')).toBe('1,234,567');
  });
});

describe('yearsSinceYear (Jahre bei smartpoint, seit 2009)', () => {
  it('rechnet Kalenderjahr minus Startjahr', () => {
    expect(yearsSinceYear(2009, new Date('2026-12-06T12:00:00Z'))).toBe(17);
    expect(yearsSinceYear(2009, new Date('2027-01-01T00:00:00Z'))).toBe(18);
  });
});

describe('completedYearsSince (Jahre an der HTL, Stichtag 1. September 2017)', () => {
  const start = { year: 2017, month: 9, day: 1 };

  it('zählt vollendete Jahre erst ab dem Stichtag', () => {
    expect(completedYearsSince(start, new Date('2026-08-31T12:00:00Z'))).toBe(8);
    expect(completedYearsSince(start, new Date('2026-09-01T00:00:00Z'))).toBe(9);
    expect(completedYearsSince(start, new Date('2026-12-06T12:00:00Z'))).toBe(9);
  });

  it('liefert 0 im ersten Jahr und nie negative Werte', () => {
    expect(completedYearsSince(start, new Date('2018-08-31T00:00:00Z'))).toBe(0);
    expect(completedYearsSince(start, new Date('2016-01-01T00:00:00Z'))).toBe(0);
  });
});
