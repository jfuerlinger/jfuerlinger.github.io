import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseAllowlistYaml, type Project } from '../lib/allowlist.ts';
import type { MetaFile, RepoMeta } from '../lib/meta.ts';

export interface ProjectWithMeta extends Project {
  meta: RepoMeta;
}

// Astro baut aus dem Projektverzeichnis; import.meta.url zeigt im Bundle nach dist/.
const dataDir = resolve(process.cwd(), 'src/data');

/** Allowlist plus meta.json. Bricht den Build ab, wenn Allowlist ungültig ist oder Metadaten fehlen. */
export function loadProjects(): ProjectWithMeta[] {
  const { projects, errors } = parseAllowlistYaml(readFileSync(resolve(dataDir, 'projects.yml'), 'utf8'));
  if (errors.length > 0) throw new Error(`Allowlist ungültig:\n- ${errors.join('\n- ')}`);

  const metaPath = resolve(dataDir, 'meta.json');
  if (!existsSync(metaPath)) {
    throw new Error('src/data/meta.json fehlt. Bitte zuerst `npm run meta` ausführen.');
  }
  const meta = JSON.parse(readFileSync(metaPath, 'utf8')) as MetaFile;

  return [...projects]
    .sort((a, b) => a.order - b.order)
    .map((p) => {
      const m = meta.repos[p.repo];
      if (!m) throw new Error(`Keine Metadaten für ${p.repo} in meta.json. Bitte \`npm run meta\` ausführen.`);
      return { ...p, meta: p.language ? { ...m, language: p.language } : m };
    });
}
