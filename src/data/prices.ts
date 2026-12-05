import content from '../content-data/prices.json';

export interface PriceCard {
  title: string;
  bestFor: string;
  note: string;
  includes: string[];
  cta: string;
}

export const priceCards: PriceCard[] = content.priceCards;
