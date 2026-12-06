import { publishedEntries, validateEditorial } from '../lib/editorial.mjs';

export interface Category { name: string; slug: string; description?: string }
export interface Entry {
  title: string; status: 'draft' | 'published'; slug: string; seoTitle: string;
  metaDescription: string; category: string; featuredImage: string;
  featuredImageAlt: string; publishDate: string; body?: string;
  aspectRatio?: '1:1' | '9:16'; slides?: Slide[];
}
export interface Slide {
  type: 'image' | 'video'; image?: string; alt?: string; video?: string;
  poster?: string; caption: string; transcript?: string;
}
const posts = Object.values(import.meta.glob<Entry>('../content-data/posts/*.json', {eager: true, import: 'default'}));
const stories = Object.values(import.meta.glob<Entry>('../content-data/stories/*.json', {eager: true, import: 'default'}));
export const categories = Object.values(import.meta.glob<Category>('../content-data/categories/*.json', {eager: true, import: 'default'}));
const errors = validateEditorial({posts, stories, categories});
if (errors.length) throw new Error('Content is not ready to publish:\n' + errors.join('\n'));
export const publishedPosts: Entry[] = publishedEntries(posts);
export const publishedStories: Entry[] = publishedEntries(stories);
export const categoryFor = (slug: string) => categories.find(c => c.slug === slug)!;
export const categoriesFor = (entries: Entry[]) => categories.filter(c => entries.some(e => e.category === c.slug));
export const formatDate = (date: string) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
