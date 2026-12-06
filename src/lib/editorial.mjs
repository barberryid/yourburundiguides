// Shared by the build validator and Astro. Drafts never become public routes.
export const isPublished = entry => entry?.status === 'published';
export const publishedEntries = entries => entries.filter(isPublished).sort((a, b) => b.publishDate.localeCompare(a.publishDate) || a.title.localeCompare(b.title));
export const validSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && !['index', 'category'].includes(value);
export const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
export const validMediaPath = (value, kind = 'image') => typeof value === 'string' && !/[\\%?#]/.test(value) && !value.split('/').some(p => p === '.' || p === '..') && (kind === 'image' ? /^\/images\/.+\.(jpe?g|png|webp)$/i : /^\/media\/.+\.(mp4|webm)$/i).test(value);

export function validateEditorial({posts, stories, categories}, assetExists = () => true) {
  const errors = [];
  const fail = (at, message) => errors.push(`${at}: ${message}`);
  const text = (value, at) => { if (typeof value !== 'string' || !value.trim()) fail(at, 'Required before publishing.'); };
  const media = (value, at, kind = 'image') => {
    if (!validMediaPath(value, kind)) fail(at, `Choose a local ${kind === 'image' ? 'JPG, PNG or WebP image' : 'MP4 or WebM video'}.`);
    else if (!assetExists(value)) fail(at, `Media not found: ${value}`);
  };
  const categorySlugs = new Set();
  for (const [i, category] of categories.entries()) {
    const at = `categories[${i}]`;
    if (!category || typeof category !== 'object') { fail(at, 'Expected a category object.'); continue; }
    text(category.name, `${at}.name`);
    if (!validSlug(category.slug)) fail(`${at}.slug`, 'Use lowercase words separated by hyphens.');
    if (categorySlugs.has(category.slug)) fail(`${at}.slug`, 'Category slug must be unique.');
    categorySlugs.add(category.slug);
  }
  for (const [kind, entries] of Object.entries({posts, stories})) {
    const slugs = new Set();
    for (const [i, entry] of entries.entries()) {
      const at = `${kind}[${i}] (${entry?.title ?? 'untitled'})`;
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) { fail(at, 'Expected an entry object.'); continue; }
      if (!['draft', 'published'].includes(entry.status)) fail(`${at}.status`, 'Choose draft or published.');
      if (!isPublished(entry)) continue; // Allow unfinished drafts, including missing images/category.
      for (const key of ['title','seoTitle','metaDescription','featuredImageAlt']) text(entry[key], `${at}.${key}`);
      if (!validSlug(entry.slug)) fail(`${at}.slug`, 'Use lowercase words separated by hyphens (not index or category).');
      if (slugs.has(entry.slug)) fail(`${at}.slug`, 'Published URL slug must be unique within its collection.');
      slugs.add(entry.slug);
      if (!categorySlugs.has(entry.category)) fail(`${at}.category`, 'Choose an existing category. Reassign entries before deleting or renaming its slug.');
      if (!validDate(entry.publishDate)) fail(`${at}.publishDate`, 'Choose a valid publication date (YYYY-MM-DD).');
      media(entry.featuredImage, `${at}.featuredImage`);
      if (kind === 'posts') text(entry.body, `${at}.body`);
      else {
        if (!['1:1','9:16'].includes(entry.aspectRatio)) fail(`${at}.aspectRatio`, 'Choose 1:1 or 9:16.');
        if (!Array.isArray(entry.slides) || !entry.slides.length) { fail(`${at}.slides`, 'Add at least one slide.'); continue; }
        entry.slides.forEach((slide, n) => {
          const prefix = `${at}.slides[${n}]`;
          if (!slide || typeof slide !== 'object') { fail(prefix, 'Expected a slide object.'); return; }
          text(slide.caption, `${prefix}.caption`);
          if (!['image','video'].includes(slide.type)) fail(`${prefix}.type`, 'Choose image or video.');
          if (slide.type === 'video') {
            media(slide.video, `${prefix}.video`, 'video');
            media(slide.poster, `${prefix}.poster`);
          } else {
            media(slide.image, `${prefix}.image`);
            text(slide.alt, `${prefix}.alt`);
          }
        });
      }
    }
  }
  return errors;
}
