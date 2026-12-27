# Your Burundi Guides

Astro static site for Your Burundi Guides, a private local guiding service based in Bujumbura, Burundi.

The site is designed to be simple, fast, mobile-first, and conversion-focused. The primary conversion action is contacting Gabriel on WhatsApp for local guiding, transport, airport pickup, translation, day trips, and practical arrival support.

## Tech Stack

- Astro 5 static output
- Tailwind CSS through `@tailwindcss/vite`
- `@astrojs/sitemap`
- Cloudflare Pages-ready static build

## Scripts

```bash
npm run dev
npm run build
npm run preview
```

`npm run build` outputs the static site to `dist/`.

## Site Structure

Main routes live in `src/pages/`:

- `/` - conversion-focused homepage
- `/services/` - guiding, transport, airport pickup, translation, planning, and cultural support
- `/prices/` - quote-based pricing information without fixed invented prices
- `/visa/` - practical arrival and visa guidance with official-source cautions
- `/photos/` - Burundi travel photo gallery
- `/reviews/` - traveller reviews
- `/things-to-do/` - popular Burundi places and trip ideas
- `/contact/` - WhatsApp and email contact options

Shared layout and navigation:

- `src/layouts/BaseLayout.astro` - metadata, Open Graph, structured data injection, header/footer wrapper
- `src/components/Header.astro` - desktop and mobile navigation with WhatsApp CTA
- `src/components/Footer.astro` - footer links and contact details

Homepage-focused components:

- `src/components/Hero.astro`
- `src/components/GuideProfiles.astro`
- `src/components/ServiceCards.astro`
- `src/components/PriceCards.astro`
- `src/components/ReviewCards.astro`
- `src/components/GalleryGrid.astro`
- `src/components/FAQ.astro`
- `src/components/WhatsAppCTA.astro`
- `src/components/SectionHeading.astro`

## Content Data

Editable content is stored in `src/content-data/*.json`. Pages CMS exposes browser forms defined by `.pages.yml`. The existing `src/data/*.ts` modules import those files for components:

- `site.ts` - global site metadata, WhatsApp link, email, guide profiles, page titles and descriptions
- `services.ts` - service cards and best-for lists
- `prices.ts` - quote-based price cards
- `reviews.ts` - traveller review cards
- `gallery.ts` - photo paths, alt text, and categories
- `faqs.ts` - FAQ accordion content

Edit the JSON content files or use the CMS instead of hard-coding repeated content inside page templates. See [CMS.md](CMS.md) for owner setup, collaborator access, editing instructions, publishing and rollback. The editor entry page is `/admin/`.

`npm run validate:content` checks required fields and image references; `npm run build` runs it automatically before building. Pull the latest GitHub changes before local work because CMS saves create commits.

## Homepage Flow

The homepage opens with a live wordmark, introduction, Gabriel’s portrait and the four guide benefits. Services and profiles come next, followed by Discover Burundi, reviews, booking, quotes, FAQ and the contact panel. Shared navigation lives in `src/data/navigation.ts`.

The original section IDs still work. Travel Advice links to `/#practical-information` and `/#faq`. The service links use permanent IDs on the individual service records, so reordering them in the CMS keeps the same destinations.

## Replacing the homepage portrait

1. Save a new compressed JPG, PNG or WebP under `public/images/hero/`. Keep both profile photos under `public/images/guides/` and leave the drummers image in place for Discover Burundi.
2. In `src/content-data/home.json`, edit only `heroPhoto`. Set `src` to the new public path, for example `/images/hero/gabriel-and-ernest.jpg`. When both guides appear, set `alt` to “Gabriel Ndikumana and Ernest Bukuru, local guides in Burundi”. Set `position` to the horizontal and vertical focal point in percentages. Start with `50% 12%` and check both faces.
3. Run `npm run build` and `npm run preview`. Check the crop on a phone, tablet and desktop. Astro reads the dimensions and produces responsive WebP files. The same fields appear in Pages CMS under Homepage introduction → Homepage portrait.

## WhatsApp Handling

The main WhatsApp number and message are configured in `src/content-data/contact.json` and shared through `src/data/site.ts`:

```text
+257 69 52 87 84
```

The `whatsappLink` uses `wa.me` with a URL-encoded prefilled message. Keep all WhatsApp CTAs pointed to this central value unless there is a deliberate reason to override it.

## Styling Notes

Global design tokens and component classes are in `src/styles/global.css`.

Figtree is served locally from `public/fonts/figtree.woff2` with its SIL Open Font licence. The palette and layout primitives are in the shared stylesheet. Header and in-page links make WhatsApp available without a fixed overlay.

## Images

Static images live in `public/images/`:

- `hero/` - homepage hero image
- `guides/` - guide profile images
- `gallery/` - photo gallery images
- `reviews/` - review avatar/trip images
- `og/` - Open Graph image

Image components should use meaningful alt text, explicit `width` and `height`, `decoding="async"`, and `loading="lazy"` for below-the-fold images.

## SEO And Accessibility

The site uses:

- Per-page titles and descriptions from `src/data/site.ts`
- Canonical URLs through `BaseLayout.astro`
- Open Graph and Twitter metadata
- JSON-LD structured data on the homepage
- Semantic page structure with header, nav, main, sections, and footer
- Native FAQ disclosures and keyboard-accessible navigation
- Visible focus styles through `:focus-visible`

## Deployment

The site is configured for static output with trailing slashes in `astro.config.mjs`.

Build before deploying:

```bash
npm run build
```

The configured production site URL is:

```text
https://www.yourburundiguides.com
```

## Blog and visual stories

Pages CMS provides Blog posts, Web stories / media and shared Categories collections, with an Add item button for each. The repository starts with 30 draft posts and 30 draft stories; more can be added without code changes. Only Published entries generate public routes and sitemap entries. See [CMS.md](CMS.md#blog-posts-visual-stories-and-categories) for writing, publishing, media and category instructions.

New public routes: `/blog/`, `/blog/<slug>/`, `/stories/`, `/stories/<slug>/`, and `/blog/category/<slug>/` or `/stories/category/<slug>/` for categories with published entries. Drafts are excluded from the website but are readable in this public GitHub repository. Visual stories support square and vertical image/video slides; they are not AMP Web Stories.

Run `npm test` for validation/rendering tests, `npm run test:publishing` for full publishing/unpublishing builds, and `npm run build` for the production build.
