import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/blog' }),
    schema: z.object({
      titulo: z.string(), corto: z.string(), descripcion: z.string().max(165), imagen: z.string(), alt: z.string(),
      orden: z.number(), fecha: z.string(), respuesta: z.string(),
      fuentes: z.array(z.object({ texto: z.string(), url: z.string().url() })), relacionados: z.array(z.string()),
    }),
  }),
  legal: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/legal' }), schema: z.object({ titulo: z.string(), descripcion: z.string() }) }),
};
