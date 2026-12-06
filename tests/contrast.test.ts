import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Liest die Farb-Tokens eines Selektor-Blocks aus global.css. */
function tokens(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThanOrEqual(0);
  const block = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries([...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2].toLowerCase()]));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync('src/styles/global.css', 'utf8');
const themes = [
  { name: 'hell', t: tokens(css, ':root') },
  { name: 'dunkel', t: tokens(css, ":root[data-theme='dark']") },
];

describe.each(themes)('Kontrast im $name Modus (WCAG 2.x)', ({ t }) => {
  it.each(['text', 'muted', 'accent'])('%s hat >= 4,5:1 auf bg, surface und tint', (key) => {
    for (const bg of ['bg', 'surface', 'tint']) expect(ratio(t[key], t[bg]), `${key} auf ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('Signalton (Fokus, Hover) und UI-Ränder haben >= 3:1 auf bg und surface', () => {
    for (const bg of ['bg', 'surface']) {
      expect(ratio(t.signal, t[bg]), `signal auf ${bg}`).toBeGreaterThanOrEqual(3);
      expect(ratio(t.rule, t[bg]), `rule auf ${bg}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('Text auf dem primären Button (on-accent auf accent) hat >= 4,5:1', () => {
    expect(ratio(t['on-accent'], t.accent)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Dunkel-Tokens: media query und data-theme stimmen überein', () => {
  it('prefers-color-scheme-Block nutzt dieselben Farben wie data-theme=dark', () => {
    const start = css.indexOf("@media (prefers-color-scheme: dark)");
    const block = css.slice(start, css.indexOf('\n}\n', css.indexOf(':root:not', start)));
    const fromMedia = Object.fromEntries([...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2].toLowerCase()]));
    expect(fromMedia).toEqual(themes[1].t);
  });
});
