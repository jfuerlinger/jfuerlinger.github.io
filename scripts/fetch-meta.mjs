// Dünner I/O-Rand: holt Metadaten nur für Allowlist-Einträge (GET /repos/{owner}/{repo}).
// Logik (Validierung, Merge, Fallback) steckt in src/lib/*.ts und ist getestet.
// Läuft mit Node >= 22.6 (`--experimental-strip-types`, ab 22.18/24 ohnehin Standard).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseAllowlistYaml } from '../src/lib/allowlist.ts';
import { mergeMeta } from '../src/lib/meta.ts';

const ALLOWLIST = new URL('../src/data/projects.yml', import.meta.url);
const META = new URL('../src/data/meta.json', import.meta.url);

async function fetchRepo(repo) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-build',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 200) return { status: 'ok', data: await res.json() };
    if (res.status === 404) return { status: 'missing' };
    return { status: 'unavailable', reason: `HTTP ${res.status}` };
  } catch (e) {
    return { status: 'unavailable', reason: `Netzwerkfehler: ${e.message}` };
  }
}

const { projects, errors: schemaErrors } = parseAllowlistYaml(readFileSync(ALLOWLIST, 'utf8'));
if (schemaErrors.length > 0) {
  console.error(`meta: Allowlist ungültig:\n- ${schemaErrors.join('\n- ')}`);
  process.exit(1);
}

let previous = null;
if (existsSync(META)) {
  try {
    previous = JSON.parse(readFileSync(META, 'utf8'));
  } catch {
    console.warn('meta: vorhandene meta.json nicht lesbar, ignoriere sie.');
  }
}

const repos = projects.map((p) => p.repo);
const results = {};
for (const repo of repos) results[repo] = await fetchRepo(repo);

const { meta, errors, warnings } = mergeMeta(repos, results, previous, new Date().toISOString());
for (const w of warnings) console.warn(`meta: Warnung: ${w}`);
if (errors.length > 0 || !meta) {
  console.error(`meta: Abbruch:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

writeFileSync(META, `${JSON.stringify(meta, null, 2)}\n`);
console.log(`meta: ${repos.length} Repos, Stand ${meta.fetchedAt}`);
