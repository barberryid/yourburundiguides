import content from '../content-data/gallery.json';

export interface GalleryImage {
  src: string;
  alt: string;
  category: string;
}

export const galleryImages: GalleryImage[] = content.galleryImages;
