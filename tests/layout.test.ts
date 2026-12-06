import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const pages = [
  { file: 'dist/index.html', lang: 'de', other: 'en', self: 'https://jfuerlinger.github.io/' },
  { file: 'dist/en/index.html', lang: 'en', other: 'de', self: 'https://jfuerlinger.github.io/en/' },
];

describe.each(pages)('$file', ({ file, lang, other, self }) => {
  const html = readFileSync(file, 'utf8');

  it('setzt passendes html lang', () => {
    expect(html).toMatch(new RegExp(`<html[^>]*\\blang="${lang}"`));
  });

  it('enthält hreflang-Links für de, en und x-default', () => {
    expect(html).toContain('hreflang="de" href="https://jfuerlinger.github.io/"');
    expect(html).toContain('hreflang="en" href="https://jfuerlinger.github.io/en/"');
    expect(html).toContain('hreflang="x-default"');
  });

  it('enthält Canonical, Beschreibung und Open Graph', () => {
    expect(html).toContain(`rel="canonical" href="${self}"`);
    expect(html).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html).toContain('property="og:title"');
    expect(html).toContain('property="og:locale"');
  });

  it('hat Skip-Link, main, Sprach- und Theme-Umschalter', () => {
    expect(html).toContain('class="skip-link"');
    expect(html).toContain('<main id="main"');
    expect(html).toContain('data-theme-toggle');
    expect(html).toMatch(new RegExp(`<a [^>]*hreflang="${other}"`));
  });

  it('verlinkt auf den Rezepte-Bereich', () => {
    expect(html).toMatch(/<a [^>]*href="\/rezepte\/"/);
  });

  it('hat die Platzhalter-Sektionen', () => {
    expect((html.match(/<section/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it('lädt keine externen Ressourcen', () => {
    const tags = [...html.matchAll(/<(?:link|script|img|iframe|source|a)\b[^>]*>/g)].map((m) => m[0]);
    const external = tags.filter(
      (t) => /\b(?:src|href)="(?:https?:)?\/\//.test(t) && !/rel="(?:alternate|canonical)"/.test(t),
    );
    // Erlaubt: eigene Seiten, die beiden Profil-Links und Repo-Links der Allowlist (nur Navigation, kein Ressourcen-Laden).
    const profileLink = /<a [^>]*href="https:\/\/(?:github\.com\/jfuerlinger(?:\/[A-Za-z0-9._-]+)?|www\.linkedin\.com\/in\/josef-f%C3%BCrlinger-417ba025)"/;
    const foreign = external.filter(
      (t) => !/(?:src|href)="https:\/\/jfuerlinger\.github\.io\//.test(t) && !profileLink.test(t),
    );
    expect(foreign).toEqual([]);
    expect(html).not.toMatch(/url\(\s*['"]?https?:/);
    expect(html).not.toMatch(/@import/);
  });
});
