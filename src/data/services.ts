import content from '../content-data/services.json';

export interface Service {
  anchor?: string;
  icon: string;
  title: string;
  description: string;
  bestFor?: string[];
}

export const services: Service[] = content.services;
