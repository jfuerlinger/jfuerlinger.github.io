import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAllowlistYaml } from '../src/lib/allowlist.ts';
import { education, stations } from '../src/data/profile.ts';

const { projects } = parseAllowlistYaml(readFileSync('src/data/projects.yml', 'utf8'));
const allowed = new Set(projects.map((p) => p.repo));

const GITHUB = 'https://github.com/jfuerlinger';
const LINKEDIN = 'https://www.linkedin.com/in/josef-f%C3%BCrlinger-417ba025';

const pages = [
  {
    file: 'dist/index.html',
    tagline: 'Softwareentwicklung · Architektur · Lehre',
    place: 'Oberösterreich, Österreich',
    asOf: 'Stand 12/2026',
    statLabels: ['Jahre bei smartpoint', 'Jahre an der HTL Leonding', 'Öffentliche eigene Repos (ohne Forks)', 'öffentlich + privat'],
    techGroups: ['Backend', 'Frontend', 'Cloud / DevOps', 'Lehre'],
    also: 'Außerdem: Rust, Swift',
    lang: 'de' as const,
  },
  {
    file: 'dist/en/index.html',
    tagline: 'Software engineering · Architecture · Teaching',
    place: 'Upper Austria, Austria',
    asOf: 'As of 12/2026',
    statLabels: ['Years at smartpoint', 'Years at HTL Leonding', 'Public own repos (no forks)', 'public + private'],
    techGroups: ['Backend', 'Frontend', 'Cloud / DevOps', 'Teaching'],
    also: 'Also: Rust, Swift',
    lang: 'en' as const,
  },
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const textOf = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe.each(pages)('$file Design', ({ file, tagline, place, asOf, statLabels, techGroups, also, lang }) => {
  const html = readFileSync(file, 'utf8');

  it('Hero: genau eine h1, Tagline und zwei Link-Buttons mit korrektem Ziel', () => {
    expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
    expect(html).toMatch(/<section[^>]*class="hero"/);
    const terms = [...html.match(/<p class="tagline">[\s\S]*?<\/p>/)![0].matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map((m) => m[1]);
    expect(terms).toEqual(tagline.split(' · '));
    const primary = html.match(/<a [^>]*class="btn btn-primary"[^>]*>/)?.[0] ?? '';
    const secondary = html.match(/<a [^>]*class="btn btn-secondary"[^>]*>/)?.[0] ?? '';
    expect(primary).toContain(`href="${GITHUB}"`);
    expect(secondary).toContain(`href="${LINKEDIN}"`);
    expect(primary + secondary).toMatch(/rel="noopener"[\s\S]*rel="noopener"/);
  });

  it('Hero: Ort steht genau einmal im Schriftfeld, Stand-Angabe daneben', () => {
    const note = html.match(/<div class="sheet-note">[\s\S]*?<\/div>/)?.[0] ?? '';
    expect(textOf(note)).toBe(`${place} ${asOf}`);
    expect(html.split(place).length - 1).toBe(1);
  });

  it('Kennzahlen: genau vier Werte mit Beschriftung und dezenter Stand-Angabe', () => {
    const stats = html.match(/<dl class="stats">[\s\S]*?<\/dl>/)?.[0] ?? '';
    const items = stats.split('<div class="stat">').slice(1);
    expect(items).toHaveLength(4);
    for (const i of items) expect(i).toMatch(/<dd[^>]*>[\d.,  ]+<\/dd>/);
    for (const l of statLabels) expect(stats, l).toContain(l);
    expect(html).toMatch(new RegExp(`class="stats-asof"[^>]*>${asOf}<`));
  });

  it('Kennzahlen: nennt 182 Repos und 4076 Contributions und die berechneten Jahre', () => {
    const stats = textOf(html.match(/<dl class="stats">[\s\S]*?<\/dl>/)![0]);
    expect(stats).toMatch(/182/);
    expect(stats).toMatch(/4[.,  ]?076/);
    const year = new Date().getUTCFullYear();
    expect(stats).toContain(String(year - 2009));
  });

  it('Timeline: zwei geordnete Listen mit allen Stationen und Ausbildungen', () => {
    const lists = [...html.matchAll(/<ol class="timeline"[^>]*>([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
    expect(lists).toHaveLength(2);
    expect((lists[0].match(/<li\b/g) ?? []).length).toBe(stations.length);
    expect((lists[1].match(/<li\b/g) ?? []).length).toBe(education.length);
    for (const s of [...stations, ...education]) expect(html).toContain(s.period[lang]);
  });

  it('Tech-Schwerpunkte: vier Gruppen und Zusatzzeile', () => {
    const groups = html.split('<div class="tech-group"').slice(1);
    expect(groups).toHaveLength(4);
    techGroups.forEach((g, i) => expect(groups[i]).toMatch(new RegExp(`<h3[^>]*>${g.replace('/', '\\/')}</h3>`)));
    expect(html).toContain(also);
    expect(html).not.toMatch(/role="progressbar"|<meter|<progress|★/);
  });

  it('Karten-Grid: acht Karten, subly als Feature, Titel-Links nur auf Allowlist-Repos', () => {
    const cards = html.split('<article class="project"').slice(1).map((c) => c.split('</article>')[0]);
    expect(cards).toHaveLength(8);
    expect(cards.filter((c) => c.startsWith(' data-feature'))).toHaveLength(1);
    expect(cards[0]).toMatch(/^ data-feature/);
    expect(cards[0]).toContain('github.com/jfuerlinger/subly"');
    for (const c of cards) {
      const link = c.match(/<h3[^>]*><a href="https:\/\/github\.com\/(jfuerlinger\/[^"]+)"/)?.[1];
      expect(allowed.has(link ?? ''), link).toBe(true);
      // Kein Link-in-Link: nur Titel und optional Projektseite sind Links.
      expect((c.match(/<a\b/g) ?? []).length).toBeLessThanOrEqual(2);
    }
  });

  it('Header/Landmarken: Anker-Navigation, header, main, footer, theme-color hell/dunkel', () => {
    expect(html).toMatch(/<header\b/);
    expect(html).toMatch(/<footer\b/);
    expect(html).toMatch(/<nav [^>]*aria-label="[^"]+"[^>]*>[\s\S]*?href="#[a-z-]+"/);
    expect(html).toMatch(/<meta name="theme-color" content="#[0-9a-f]{6}" media="\(prefers-color-scheme: light\)"/i);
    expect(html).toMatch(/<meta name="theme-color" content="#[0-9a-f]{6}" media="\(prefers-color-scheme: dark\)"/i);
  });

  it('Überschriften-Hierarchie springt nicht', () => {
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
    expect(levels[0]).toBe(1);
    levels.forEach((l, i) => i > 0 && expect(l - levels[i - 1]).toBeLessThanOrEqual(1));
  });
});

describe('Fonts und CSS', () => {
  const files = walk('dist');
  const css = files.filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const html = readFileSync('dist/index.html', 'utf8');

  it('Schrift ist self-hosted (woff2 in dist/, keine Google-Fonts-Hosts)', () => {
    expect(files.some((f) => f.endsWith('.woff2'))).toBe(true);
    expect(css).toMatch(/@font-face/);
    expect(css).toMatch(/font-display:\s*swap/);
    for (const f of files.filter((f) => /\.(html|css|js)$/.test(f))) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
    }
  });

  it('nutzt genau die zwei gewählten Schriften (Bricolage Grotesque und Literata), keine Inter-Reste', () => {
    const woff = files.filter((f) => f.endsWith('.woff2')).map((f) => f.split('/').pop()!);
    expect(woff.some((f) => f.startsWith('bricolage-grotesque-latin-'))).toBe(true);
    expect(woff.some((f) => f.startsWith('literata-latin-'))).toBe(true);
    expect(woff.filter((f) => /^inter-/.test(f))).toEqual([]);
    expect(html).toMatch(/<link rel="preload" href="[^"]*bricolage-grotesque[^"]*\.woff2"/);
    expect(html).toMatch(/<link rel="preload" href="[^"]*literata[^"]*\.woff2"/);
  });

  it('lädt nur lateinische Subsets (keine kyrillischen/griechischen/vietnamesischen Dateien)', () => {
    const woff = files.filter((f) => f.endsWith('.woff2'));
    expect(woff.length).toBeGreaterThan(0);
    expect(woff.filter((f) => /cyrillic|greek|vietnamese/.test(f))).toEqual([]);
  });

  it('enthält prefers-reduced-motion mit Transition-/Animation-Abschaltung', () => {
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toMatch(/prefers-reduced-motion:\s*no-preference/);
    expect(css).toMatch(/scroll-behavior/);
  });

  it('hat sichtbare Fokus-Stile', () => {
    expect(css).toMatch(/:focus-visible/);
  });

  it('bindet CSS nicht render-blockierend von extern ein', () => {
    expect(html).not.toMatch(/<link[^>]*rel="stylesheet"[^>]*href="https?:/);
    expect(existsSync('dist/index.html')).toBe(true);
  });
});
