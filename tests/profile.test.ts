import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const GITHUB = 'https://github.com/jfuerlinger';
const LINKEDIN = 'https://www.linkedin.com/in/josef-f%C3%BCrlinger-417ba025';

const pages = [
  {
    file: 'dist/index.html',
    stations: [
      'seit 2009', '2012', 'seit Oktober 2017', 'seit September 2017',
      '2004–2009', '2008', '1998–2003',
    ],
    names: ['smartpoint', 'HTL Leonding', 'voestalpine', 'Hagenberg', 'Blekinge'],
    place: 'Oberösterreich',
  },
  {
    file: 'dist/en/index.html',
    stations: [
      'since 2009', '2012', 'since October 2017', 'since September 2017',
      '2004–2009', '2008', '1998–2003',
    ],
    names: ['smartpoint', 'HTL Leonding', 'voestalpine', 'Hagenberg', 'Blekinge'],
    place: 'Upper Austria',
  },
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe.each(pages)('$file Profil', ({ file, stations, names, place }) => {
  const html = readFileSync(file, 'utf8');

  it('verlinkt GitHub und LinkedIn mit rel="noopener" und sprechendem Linktext', () => {
    const anchors = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
    for (const [href, text] of [[GITHUB, 'GitHub'], [LINKEDIN, 'LinkedIn']]) {
      const a = anchors.find((x) => x.includes(`href="${href}"`));
      expect(a, href).toBeDefined();
      expect(a).toMatch(/rel="[^"]*\bnoopener\b[^"]*"/);
      expect(a).toContain(text);
    }
  });

  it('nennt alle Stationen mit Jahreszahlen', () => {
    for (const s of stations) expect(html, s).toContain(s);
    for (const n of names) expect(html, n).toContain(n);
  });

  it('nennt nur Oberösterreich als Ort und keine Überhöhungen', () => {
    expect(html).toContain(place);
    expect(html).not.toMatch(/Experte|expert|Speaker|Talk|Vortrag/i);
  });

  it('zeigt die aktuelle Rolle', () => {
    expect(html).toMatch(/Lead Developer (?:&#38;|&amp;|&) Solution Architect/);
  });
});

describe('dist enthält keine verbotenen Muster', () => {
  const textFiles = walk('dist').filter((f) => /\.(html|xml|txt|css|js|json|svg|webmanifest)$/.test(f));
  const forbidden: [string, RegExp][] = [
    ['mailto:', /mailto:/i],
    ['E-Mail-Adresse', /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/],
    ['hey-joe.tech', /hey-joe\.tech/i],
    ['Marchtrenk', /Marchtrenk/i],
    ['192.168.', /192\.168\./],
    ['moodle_submissions', /moodle_submissions/i],
  ];

  it('prüft mindestens die beiden Startseiten', () => {
    expect(textFiles).toContain(join('dist', 'index.html'));
    expect(textFiles).toContain(join('dist', 'en', 'index.html'));
  });

  // Die Rezepte enthalten SSH-Beispiele (user@host) mit Platzhalter-Hosts, keine Mailadressen.
  const sshExamples = /\bnetwork@(?:docker\.local|ssh\.example\.org)\b/g;

  it.each(forbidden)('%s fehlt in dist/', (_label, re) => {
    const hits = textFiles.filter((f) => re.test(readFileSync(f, 'utf8').replace(sshExamples, 'ssh-beispiel')));
    expect(hits).toEqual([]);
  });
});
