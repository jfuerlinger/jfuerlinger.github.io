import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAllowlistYaml } from '../src/lib/allowlist.ts';

const { projects } = parseAllowlistYaml(readFileSync('src/data/projects.yml', 'utf8'));
const allowed = new Set(projects.map((p) => p.repo.toLowerCase()));

const pages = [
  { file: 'dist/index.html', groups: ['Projekte', 'Lehre'], updated: 'zuletzt aktualisiert' },
  { file: 'dist/en/index.html', groups: ['Projects', 'Teaching'], updated: 'last updated' },
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function cards(html: string): string[] {
  return html.split('<article class="project"').slice(1).map((c) => c.split('</article>')[0]);
}

describe.each(pages)('$file Projektkarten', ({ file, groups, updated }) => {
  const html = readFileSync(file, 'utf8');
  const found = cards(html);

  it('zeigt eine Karte je Allowlist-Eintrag, in Reihenfolge', () => {
    const repos = found.map((c) => c.match(/href="https:\/\/github\.com\/(jfuerlinger\/[^"]+)"/)?.[1]);
    expect(repos).toEqual(projects.map((p) => p.repo));
  });

  it('gibt jeder Karte Repo-Link, Sprache und Stand ohne Sterne', () => {
    expect(found.length).toBeGreaterThan(0);
    for (const c of found) {
      expect(c).toMatch(/<h3[^>]*><a href="https:\/\/github\.com\/jfuerlinger\/[^"]+"/);
      expect(c).toMatch(new RegExp(`class="[^"]*\\bmeta\\b[^"]*">(?:<span class="meta-lang">[^<]+</span>)?<span>${updated} \\d{2}/\\d{4}</span>`));
      expect(c).not.toMatch(/\bstars?\b|\bsterne?\b|★|⭐/i);
    }
  });

  it('hat die Gruppen als Überschriften', () => {
    for (const g of groups) expect(html).toMatch(new RegExp(`<h2[^>]*>${g}</h2>`));
  });

  it('verlinkt Projektseiten nur für Einträge mit page (serta, htl-csharp)', () => {
    const pagesOnCards = found.map((c) => [...c.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('https://github.com/jfuerlinger/')));
    expect(pagesOnCards).toEqual(projects.map((p) => (p.page ? [p.page] : [])));
    expect(projects.filter((p) => p.page).map((p) => p.repo)).toEqual(['jfuerlinger/serta', 'jfuerlinger/htl-csharp']);
  });
});

describe('dist: GitHub-Links', () => {
  it('verweisen außer auf das Profil nur auf Allowlist-Repos', () => {
    const files = walk('dist').filter((f) => f.endsWith('.html'));
    const repoLinks = new Set<string>();
    for (const f of files) {
      const html = readFileSync(f, 'utf8');
      for (const m of html.matchAll(/https:\/\/github\.com\/jfuerlinger(?:\/([A-Za-z0-9._-]+))?/g)) {
        if (m[1]) repoLinks.add(`jfuerlinger/${m[1]}`.toLowerCase());
      }
    }
    expect([...repoLinks].filter((r) => !allowed.has(r))).toEqual([]);
    expect(repoLinks.size).toBe(allowed.size);
  });

  it('enthalten keine Hostnamen oder Beitritts-URLs aus den Projekt-READMEs', () => {
    for (const f of ['dist/index.html', 'dist/en/index.html']) {
      expect(readFileSync(f, 'utf8')).not.toMatch(/communication\.azure|teams\.microsoft/i);
    }
  });
});
