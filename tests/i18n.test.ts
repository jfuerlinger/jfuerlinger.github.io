import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { uiLanguagePairs } from '../src/lib/i18n-pairs.ts';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Sichtbarer Text plus Meta-Beschreibung, ohne Script und Style. */
function pageText(html: string): string {
  const without = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  return without
    .replace(/&amp;/g, '&')
    .replace(/&#38;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');
}

describe('uiLanguagePairs', () => {
  it('enthält das Untertitel-Paar der Rezepte-Übersicht', () => {
    const pairs = uiLanguagePairs();
    expect(pairs.some((p) => p.de.includes('Anleitungen aus meinem Homelab') && p.en.includes('Notes from my homelab'))).toBe(true);
    expect(pairs.length).toBeGreaterThan(10);
  });
});

describe('keine Seite mischt bekannte DE- und EN-Texte', () => {
  const pairs = uiLanguagePairs();
  const pages = walk('dist').filter((f) => f.endsWith('.html'));

  it('prüft alle gebauten HTML-Seiten', () => {
    expect(pages.length).toBeGreaterThan(5);
    const failures: string[] = [];
    for (const file of pages) {
      const text = pageText(readFileSync(file, 'utf8'));
      for (const pair of pairs) {
        if (text.includes(pair.de) && text.includes(pair.en)) {
          failures.push(`${file}: ${pair.source} („${pair.de.slice(0, 48)}“ / „${pair.en.slice(0, 48)}“)`);
        }
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
});
