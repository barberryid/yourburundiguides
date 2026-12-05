import content from '../content-data/services.json';

export interface Service {
  icon: string;
  title: string;
  description: string;
  bestFor?: string[];
}

export const services: Service[] = content.services;
