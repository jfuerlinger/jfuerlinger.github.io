/** Alte Jekyll-Rezeptpfade (ohne Endung) und der neue Slug unter /rezepte/. */
export const legacyRecipes = [
  { from: '/docker/docker-context', slug: 'docker-context' },
  { from: '/docker/add-nonroot-user', slug: 'add-nonroot-user' },
  { from: '/docker/docker-disaster-safety', slug: 'docker-disaster-safety' },
  { from: '/ssh/ssh-tcp-forwarding', slug: 'ssh-tcp-forwarding' },
  { from: '/hardware/usb-over-tcp', slug: 'usb-over-tcp' },
] as const;

/** Redirect-Tabelle für Astro: jeder alte Pfad, mit und ohne `.html`. */
export function recipeRedirects(): Record<string, string> {
  const table: Record<string, string> = {};
  for (const { from, slug } of legacyRecipes) {
    const to = `/rezepte/${slug}/`;
    table[from] = to;
    table[`${from}.html`] = to;
  }
  return table;
}
