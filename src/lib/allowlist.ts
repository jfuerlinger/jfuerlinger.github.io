import { parse } from 'yaml';
export type Group = 'projects' | 'teaching';

export interface Project {
  repo: string;
  group: Group;
  order: number;
  title: string;
  summary: { de: string; en: string };
  tech: string[];
  /** Optionale Projektseite, nur auf der eigenen github.io-Domain. */
  page?: string;
  /** Optional: überschreibt die von GitHub erkannte Hauptsprache (z. B. wenn HTML-Assets die Statistik verfälschen). */
  language?: string;
}

export interface AllowlistResult {
  projects: Project[];
  errors: string[];
}

const OWNER = 'jfuerlinger/';
const REPO_PATTERN = new RegExp(`^${OWNER}[A-Za-z0-9._-]+$`);
const PAGE_PREFIX = 'https://jfuerlinger.github.io/';
const GROUPS: readonly string[] = ['projects', 'teaching'];

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

/** Prüft die handgepflegte Allowlist (Schema, Pflichtfelder DE+EN, keine Duplikate, nur eigener Account). */
export function validateAllowlist(raw: unknown): AllowlistResult {
  if (!Array.isArray(raw)) {
    return { projects: [], errors: ['Allowlist muss eine Liste sein.'] };
  }
  const errors: string[] = [];
  const projects: Project[] = [];
  const seen = new Set<string>();

  raw.forEach((entry, i) => {
    const label = `Eintrag ${i + 1}${isText(entry?.repo) ? ` (${entry.repo})` : ''}`;
    const problems: string[] = [];
    if (typeof entry !== 'object' || entry === null) {
      errors.push(`${label}: kein Objekt.`);
      return;
    }
    if (!isText(entry.repo)) problems.push('repo fehlt');
    else if (!entry.repo.startsWith(OWNER)) problems.push(`repo muss mit ${OWNER} beginnen`);
    else if (!REPO_PATTERN.test(entry.repo)) problems.push('repo hat ein ungültiges Format');
    if (!GROUPS.includes(entry.group)) problems.push('group muss projects oder teaching sein');
    if (typeof entry.order !== 'number' || !Number.isFinite(entry.order)) problems.push('order muss eine Zahl sein');
    if (!isText(entry.title)) problems.push('title fehlt');
    if (!isText(entry.summary?.de)) problems.push('summary.de fehlt');
    if (!isText(entry.summary?.en)) problems.push('summary.en fehlt');
    if (!Array.isArray(entry.tech) || entry.tech.length === 0 || !entry.tech.every(isText)) {
      problems.push('tech braucht mindestens ein Stichwort');
    }
    if (entry.page !== undefined && !(isText(entry.page) && entry.page.startsWith(PAGE_PREFIX))) {
      problems.push(`page muss mit ${PAGE_PREFIX} beginnen`);
    }
    if (entry.language !== undefined && !isText(entry.language)) problems.push('language muss Text sein');
    if (isText(entry.repo)) {
      const key = entry.repo.toLowerCase();
      if (seen.has(key)) problems.push('repo ist doppelt');
      seen.add(key);
    }

    if (problems.length > 0) {
      errors.push(...problems.map((p) => `${label}: ${p}.`));
    } else {
      projects.push({
        repo: entry.repo,
        group: entry.group,
        order: entry.order,
        title: entry.title,
        summary: { de: entry.summary.de, en: entry.summary.en },
        tech: [...entry.tech],
        ...(entry.page !== undefined && { page: entry.page }),
        ...(entry.language !== undefined && { language: entry.language }),
      });
    }
  });

  return { projects, errors };
}

/** Liest die Allowlist aus YAML-Text; ungültiges YAML wird als Fehler gemeldet. */
export function parseAllowlistYaml(text: string): AllowlistResult {
  try {
    return validateAllowlist(parse(text));
  } catch (e) {
    return { projects: [], errors: [`YAML nicht lesbar: ${(e as Error).message}`] };
  }
}
