import type { Lang } from './profile.ts';

/** UI-Texte der Rezepte-Seiten. Die Rezepte selbst bleiben Englisch. */
export const recipesCopy: Record<
  Lang,
  { title: string; subtitle: string; back: string; description: string }
> = {
  de: {
    title: 'Rezepte',
    subtitle: 'Anleitungen aus meinem Homelab, jeweils auf Englisch.',
    back: '← Rezepte',
    description: 'Homelab-Rezepte zu Docker, SSH und USB über TCP, jeweils auf Englisch.',
  },
  en: {
    title: 'Recipes',
    subtitle: 'Notes from my homelab, written in English.',
    back: '← Recipes',
    description: 'Homelab recipes on Docker, SSH and USB over TCP, written in English.',
  },
};
