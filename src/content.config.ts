import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string(),
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    categoria: z.enum(['Colchones', 'Canapés', 'Medidas', 'Dormir mejor']),
    foto: z.string(),
    destacado: z.boolean().default(false),
    // Botón al final del artículo: a la calculadora, a una ficha o a una comparativa.
    enlace: z.object({ frase: z.string(), texto: z.string(), url: z.string().startsWith('/') }),
    orden: z.number(),
    fuentes: z.array(z.object({ texto: z.string(), url: z.string().url() })).min(2),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string(),
  }),
});

export const collections = { blog, legal };
