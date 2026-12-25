import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown/MDX file per project in src/content/projects/.
// Files starting with "_" are ignored (use them as templates or notes).
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/[^_]*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Shown under the title on the project page, e.g. what an acronym stands for.
      subtitle: z.string().optional(),
      summary: z.string().max(200),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      repo: z.url().optional(),
      // For projects with several repositories; each link is labeled with the repository name.
      repos: z.array(z.url()).default([]),
      demo: z.url().optional(),
      // Optional "Project details" box on the project page.
      role: z.string().optional(),
      tools: z.array(z.string()).default([]),
      duration: z.string().optional(),
      featured: z.boolean().default(false),
      // Drafts show in `npm run dev` but are left out of production builds.
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
