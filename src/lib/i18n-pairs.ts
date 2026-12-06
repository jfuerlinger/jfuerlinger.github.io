import { education, profile, stations } from '../data/profile.ts';
import { recipesCopy } from '../data/recipes-copy.ts';
import { parseAllowlistYaml } from './allowlist.ts';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildStats } from '../data/stats.ts';

export interface LanguagePair {
  de: string;
  en: string;
  source: string;
}

const MIN_LEN = 12;

function add(pairs: LanguagePair[], de: string, en: string, source: string) {
  const d = de.trim();
  const e = en.trim();
  if (d && e && d !== e && d.length >= MIN_LEN && e.length >= MIN_LEN) {
    pairs.push({ de: d, en: e, source });
  }
}

function walkLangFields(deNode: unknown, enNode: unknown, source: string, pairs: LanguagePair[]) {
  if (typeof deNode === 'string' && typeof enNode === 'string') {
    add(pairs, deNode, enNode, source);
    return;
  }
  if (Array.isArray(deNode) && Array.isArray(enNode)) {
    const n = Math.min(deNode.length, enNode.length);
    for (let i = 0; i < n; i++) walkLangFields(deNode[i], enNode[i], `${source}[${i}]`, pairs);
    return;
  }
  if (deNode && enNode && typeof deNode === 'object' && typeof enNode === 'object') {
    for (const key of Object.keys(deNode as object)) {
      walkLangFields((deNode as Record<string, unknown>)[key], (enNode as Record<string, unknown>)[key], `${source}.${key}`, pairs);
    }
  }
}

function walkDeEn(value: unknown, source: string, pairs: LanguagePair[]) {
  if (!value || typeof value !== 'object') return;
  const rec = value as Record<string, unknown>;
  if (typeof rec.de === 'string' && typeof rec.en === 'string') {
    add(pairs, rec.de, rec.en, source);
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => walkDeEn(item, `${source}[${i}]`, pairs));
    return;
  }
  for (const [key, child] of Object.entries(rec)) {
    if (key === 'de' || key === 'en') continue;
    walkDeEn(child, `${source}.${key}`, pairs);
  }
}

/** Bekannte DE/EN-Paare aus den Inhalts- und UI-Quellen der Seite. */
export function uiLanguagePairs(): LanguagePair[] {
  const pairs: LanguagePair[] = [];
  walkLangFields(profile.de, profile.en, 'profile', pairs);
  walkDeEn(stations, 'stations', pairs);
  walkDeEn(education, 'education', pairs);
  walkDeEn(buildStats(new Date('2026-12-06T00:00:00Z')), 'stats', pairs);
  walkLangFields(recipesCopy.de, recipesCopy.en, 'recipesCopy', pairs);

  const yaml = readFileSync(resolve(process.cwd(), 'src/data/projects.yml'), 'utf8');
  const { projects } = parseAllowlistYaml(yaml);
  projects.forEach((p) => walkDeEn(p.summary, `projects.${p.repo}`, pairs));

  return pairs;
}
