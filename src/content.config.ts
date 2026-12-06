import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const rezepte = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/rezepte' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().int(),
  }),
});

export const collections = { rezepte };
