import guides from '../content-data/guides.json';
import contact from '../content-data/contact.json';
import metadata from '../content-data/page-meta.json';

// Hosting identity stays in code; editors manage public contact details and content.
export const site = {
  ...{
  "name": "Your Burundi Guides",
  "siteUrl": "https://www.yourburundiguides.com",
  "tagline": "Private Local Guides in Burundi",
  "defaultTitle": metadata.home.title,
  "defaultDescription": metadata.home.description,
  "defaultOgImage": "/images/og/your-burundi-guides-og.jpg",
  "defaultLocale": "en_GB"
},
  ...contact,
  guides,
  whatsappLink: 'https://wa.me/' + contact.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(contact.whatsappMessage),
};

export const pageMeta = metadata;
