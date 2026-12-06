import { describe, expect, it } from 'vitest';
import { legacyRecipes, recipeRedirects } from './redirects';

describe('recipeRedirects', () => {
  const table = recipeRedirects();

  it('deckt alle 5 alten Rezeptpfade ab', () => {
    expect(legacyRecipes).toHaveLength(5);
    expect(table['/docker/docker-context']).toBe('/rezepte/docker-context/');
    expect(table['/docker/add-nonroot-user']).toBe('/rezepte/add-nonroot-user/');
    expect(table['/docker/docker-disaster-safety']).toBe('/rezepte/docker-disaster-safety/');
    expect(table['/ssh/ssh-tcp-forwarding']).toBe('/rezepte/ssh-tcp-forwarding/');
    expect(table['/hardware/usb-over-tcp']).toBe('/rezepte/usb-over-tcp/');
  });

  it('leitet jeden Pfad auch mit .html weiter', () => {
    expect(table['/docker/docker-context.html']).toBe('/rezepte/docker-context/');
    expect(table['/hardware/usb-over-tcp.html']).toBe('/rezepte/usb-over-tcp/');
    expect(Object.keys(table)).toHaveLength(10);
  });

  it('zeigt nur auf /rezepte/<slug>/ und nie auf sich selbst', () => {
    for (const [from, to] of Object.entries(table)) {
      expect(to).toMatch(/^\/rezepte\/[a-z0-9-]+\/$/);
      expect(from).not.toBe(to);
    }
  });
});
