import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAllowlistYaml } from './allowlist.ts';

describe('parseAllowlistYaml', () => {
  it('liest YAML und validiert es', () => {
    const yaml = [
      '- repo: jfuerlinger/x',
      '  group: projects',
      '  order: 1',
      '  title: X',
      '  summary: { de: Eins, en: One }',
      '  tech: [A]',
    ].join('\n');
    const { projects, errors } = parseAllowlistYaml(yaml);
    expect(errors).toEqual([]);
    expect(projects[0].repo).toBe('jfuerlinger/x');
  });

  it('meldet ungültiges YAML als Fehler statt zu werfen', () => {
    expect(parseAllowlistYaml('- [unclosed').errors).not.toEqual([]);
  });
});

describe('src/data/projects.yml', () => {
  const { projects, errors } = parseAllowlistYaml(readFileSync('src/data/projects.yml', 'utf8'));

  it('ist gültig', () => {
    expect(errors).toEqual([]);
  });

  it('enthält die 8 Highlights in der festgelegten Reihenfolge', () => {
    expect(projects.map((p) => p.repo.replace('jfuerlinger/', ''))).toEqual([
      'subly', 'tankbuch', 'heic-viewer', 'traefik-middlewares',
      'squawk-box', 'serta', 'leabox', 'htl-csharp',
    ]);
    expect(projects.map((p) => p.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('ordnet htl-csharp der Lehre zu, alle anderen den Projekten', () => {
    expect(projects.filter((p) => p.group === 'teaching').map((p) => p.repo)).toEqual(['jfuerlinger/htl-csharp']);
  });

  it('hat Projektseiten nur für serta und htl-csharp', () => {
    expect(projects.filter((p) => p.page).map((p) => p.repo)).toEqual(['jfuerlinger/serta', 'jfuerlinger/htl-csharp']);
  });

  it('nennt keine Hostnamen, URLs oder Personennamen mit Besitz-s in den Texten', () => {
    const text = JSON.stringify(projects.map(({ title, summary, tech }) => ({ title, summary, tech })));
    expect(text).not.toMatch(/hey-joe|https?:\/\/|\.tech|'s Box/i);
  });
});
