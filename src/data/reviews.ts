import content from '../content-data/reviews.json';

export interface Review {
  name: string;
  country: string;
  text: string;
  image?: string;
  alt?: string;
}

export const reviews: Review[] = content.reviews;
