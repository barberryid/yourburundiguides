import content from '../content-data/faqs.json';

export interface FAQ {
  question: string;
  answer: string;
}

export const faqs: FAQ[] = content.faqs;
