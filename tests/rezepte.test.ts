import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { legacyRecipes, recipeRedirects } from '../src/lib/redirects';

const slugs = [
  'docker-context',
  'add-nonroot-user',
  'docker-disaster-safety',
  'ssh-tcp-forwarding',
  'usb-over-tcp',
];

const read = (path: string) => readFileSync(`dist/${path}`, 'utf8');
const pageExists = (url: string) => {
  const clean = url.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return true;
  const rel = clean.replace(/^\//, '');
  return (
    existsSync(`dist/${rel}`) && !rel.endsWith('/')
      ? true
      : existsSync(`dist/${rel}index.html`) || existsSync(`dist/${rel}/index.html`)
  );
};

describe('Rezept-Übersicht', () => {
  const html = read('rezepte/index.html');

  it('verlinkt alle 5 Rezepte', () => {
    for (const slug of slugs) expect(html).toContain(`href="/rezepte/${slug}/"`);
  });

  it('hat eine einsprachige deutsche Überschrift', () => {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    const h1 = main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    const h1Text = h1.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    expect(h1Text).toBe('Rezepte');
    expect(h1Text).not.toMatch(/Recipes/);
    expect(main).not.toContain('Rezepte / Recipes');
  });

  it('nutzt das Layout (lang, Skip-Link, main)', () => {
    expect(html).toMatch(/<html[^>]*\blang="de"/);
    expect(html).toContain('class="skip-link"');
    expect(html).toContain('<main id="main"');
  });

  it('zeigt nur den deutschen Untertitel, nicht den englischen', () => {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    expect(main).toContain('Anleitungen aus meinem Homelab, jeweils auf Englisch.');
    expect(main).not.toContain('Notes from my homelab, written in English.');
  });
});

describe.each(slugs)('Rezept %s', (slug) => {
  const html = read(`rezepte/${slug}/index.html`);

  it('hat englischen Inhalt, Titel und Zurück-Link zur Übersicht', () => {
    expect(html).toMatch(/<html[^>]*\blang="en"/);
    expect(html).toMatch(/<h1[^>]*>[^<]+/);
    expect(html).toContain('href="/rezepte/"');
    expect(html).toContain('← Recipes');
    expect(html).not.toContain('Rezepte / Recipes');
    expect(html).not.toContain('← Rezepte');
  });

  it('enthält nicht den deutschen Übersicht-Untertitel', () => {
    expect(html).not.toContain('Anleitungen aus meinem Homelab, jeweils auf Englisch.');
  });

  it('enthält keine alten README-Links', () => {
    expect(html).not.toContain('README.md');
    expect(html).not.toMatch(/href="[^"]*\.md"/);
  });

  it('hat nur auflösbare interne Links, Bilder und Ressourcen', () => {
    const urls = [...html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    for (const url of urls) expect(pageExists(url), url).toBe(true);
  });
});

describe('Bild', () => {
  it('ist im Rezept add-nonroot-user eingebunden und im Build vorhanden', () => {
    const html = read('rezepte/add-nonroot-user/index.html');
    const src = html.match(/<img[^>]*\bsrc="([^"]+)"/)?.[1];
    expect(src).toBeTruthy();
    expect(src).toMatch(/ssh-keygen/);
    expect(existsSync(`dist${src}`)).toBe(true);
  });
});

describe('Weiterleitungen', () => {
  const table = recipeRedirects();

  it('existieren für alle alten Pfade, auch mit .html', () => {
    expect(legacyRecipes).toHaveLength(slugs.length);
    for (const from of Object.keys(table)) {
      expect(existsSync(`dist${from}/index.html`), from).toBe(true);
    }
  });

  it('zeigen auf existierende Rezeptseiten', () => {
    for (const [from, to] of Object.entries(table)) {
      const html = readFileSync(`dist${from}/index.html`, 'utf8');
      expect(html, from).toContain(`url=${to}`);
      expect(existsSync(`dist${to}index.html`), to).toBe(true);
    }
  });

  it('decken genau die vorhandenen Rezepte ab', () => {
    const targets = new Set(Object.values(table).map((t) => t.split('/')[2]));
    expect([...targets].sort()).toEqual([...slugs].sort());
    const built = readdirSync('dist/rezepte', { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'assets')
      .map((d) => d.name);
    expect(built.sort()).toEqual([...slugs].sort());
  });
});

describe('Sitemap', () => {
  it('enthält die Rezeptseiten', () => {
    const files = readdirSync('dist').filter((f) => /^sitemap-\d+\.xml$/.test(f));
    const xml = files.map((f) => read(f)).join('');
    expect(xml).toContain('https://jfuerlinger.github.io/rezepte/');
    for (const slug of slugs) expect(xml).toContain(`/rezepte/${slug}/`);
  });
});
