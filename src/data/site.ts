import guides from '../content-data/guides.json';
import contact from '../content-data/contact.json';
import metadata from '../content-data/page-meta.json';

// Hosting identity stays in code; editors manage public contact details and content.
export const site = {
  ...{
  "name": "Your Burundi Guides",
  "siteUrl": "https://www.yourburundiguides.com",
  "tagline": "Private Local Guides in Burundi",
  "defaultTitle": "Private Local Guides in Burundi | Your Burundi Guides",
  "defaultDescription": "Plan your Burundi trip with trusted local guides in Bujumbura. Airport pickup, private transport, translation, custom day trips and practical support before you arrive.",
  "defaultOgImage": "https://www.yourburundiguides.com/images/og/your-burundi-guides-og.jpg",
  "defaultLocale": "en_GB"
},
  ...contact,
  guides,
  whatsappLink: 'https://wa.me/' + contact.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(contact.whatsappMessage),
};

export const pageMeta = metadata;
