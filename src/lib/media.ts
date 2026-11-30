import { getCollection, type CollectionEntry } from 'astro:content';

export type MediaItem = CollectionEntry<'media'>['data'];

/** All media entries, newest first. */
export async function getMedia(): Promise<MediaItem[]> {
  const entries = await getCollection('media');
  return entries
    .map((entry) => ({ ...entry.data, id: entry.id }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
