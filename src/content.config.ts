/**
 * Content collections. The JSON files in src/data/ are validated against these
 * schemas at build time: a missing field, or a field the schema does not list
 * (such as a misspelled name), fails the build.
 */
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { locales, type Locale } from './i18n/locales';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

/** A text in every language of the site. */
const localized = z.strictObject({
  en: z.string().min(1),
  pt: z.string().min(1),
  es: z.string().min(1),
} satisfies Record<Locale, z.ZodType>);

/** Sites with a copy of the same work. Their names are the same in every language. */
const workSite = z.enum(['arXiv', 'medRxiv', 'bioRxiv', 'PubMed Central']);

/** "Chicago, IL" reads the same in every language. Any other place is a text in each of them. */
const place = z.union([
  z.string().regex(/^[^,]+, [A-Z]{2}$/, 'Write "City, ST", or the place in every language'),
  localized,
]);

const publications = defineCollection({
  loader: file('src/data/publications.json'),
  schema: z
    .strictObject({
      /** The entry's ID. The file loader also keeps it in the data checked here. */
      id: z.string(),
      /** As published, in every language of the site. */
      title: z.string(),
      /** The language of the title, when it is not English. */
      language: z.string().optional(),
      /** What such a title means, in the site's other languages. */
      titleTranslation: localized.partial().optional(),
      /** Authors exactly as cited, in order. */
      authors: z.string(),
      kind: z.enum([
        'Journal article',
        'Review',
        'Systematic review',
        'Preprint',
        'Book chapter',
        'Workshop paper',
        'Workshop poster',
        'Case report',
        'Manuscript',
      ]),
      section: z.enum(['clinical-ai', 'under-review', 'clinical']),
      featured: z.number().int().positive().optional(),
      venue: z.string(),
      citation: z.string().optional(),
      year: z.number().int().min(2000).max(2100),
      date: isoDate,
      doi: z
        .string()
        .regex(/^10\.\d{4,9}\/\S+$/)
        .optional(),
      pmid: z.string().regex(/^\d+$/).optional(),
      links: z
        .array(z.strictObject({ label: z.union([workSite, localized]), url: z.url() }))
        .optional(),
      summary: localized.optional(),
    })
    .refine(
      ({ language = 'en', titleTranslation }) =>
        !titleTranslation ||
        locales.every((locale) => locale in titleTranslation === (locale !== language)),
      'titleTranslation needs every language of the site except that of the title',
    ),
});

/**
 * Public pages about his talks, and press that quotes or names him, listed at
 * the end of the publications page. Each entry links to a page that names him.
 */
const media = defineCollection({
  loader: file('src/data/media.json'),
  schema: z.strictObject({
    id: z.string(),
    kind: z.enum(['Keynote', 'Invited talk', 'Panel', 'News']),
    /** Event name for talks and panels; the headline, as published, for news. */
    title: z.string(),
    /** The talk's own title, when it had one. */
    talkTitle: z.string().optional(),
    /** The language of the titles, when it is not English. */
    language: z.string().optional(),
    /** Who hosted the event, or the outlet that published the piece. */
    source: z.string(),
    location: place.optional(),
    /** When the talk was given or the piece published; a month is enough. */
    date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Use YYYY-MM-DD or YYYY-MM'),
    /** The page the title links to. */
    url: z.url(),
    /** Other pages about the same talk, such as a recording. */
    links: z.array(z.strictObject({ label: localized, url: z.url() })).optional(),
  }),
});

export const collections = { publications, media };
