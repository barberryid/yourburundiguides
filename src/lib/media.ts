import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

// The CMS keeps public URLs. Reuse its originals for the page, preview cards and video posters.
const photos = import.meta.glob<ImageMetadata>('/public/images/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { import: 'default' });

export function photoSource(src: string) {
  const load = photos[`/public${decodeURIComponent(src)}`];
  if (!load) throw new Error(`Missing local photo: ${src}`);
  return load();
}

export async function previewImage(path: string, maxWidth = 1200) {
  const src = await photoSource(path);
  const width = Math.min(maxWidth, src.width);
  const height = Math.round(width * src.height / src.width);
  const image = await getImage({src, width, height, format: 'jpg', quality: 82});
  return { src: image.src, width, height };
}

export async function articleImage(path: string) {
  if (!path.startsWith('/images/')) return {};
  const src = await photoSource(path);
  const width = Math.min(1440, src.width);
  const widths = [400, 720, 1080].filter(w => w < width).concat(width);
  const image = await getImage({src, width, widths, format:'webp', quality:80});
  return {
    src: image.src, srcSet: image.srcSet.attribute, sizes: '(max-width: 48rem) 94vw, 46rem',
    width, height: Math.round(width * src.height / src.width), loading:'lazy', decoding:'async',
  };
}
