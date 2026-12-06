# Website editing

This Astro site uses hosted [Pages CMS](https://app.pagescms.org/) to edit JSON content in GitHub. Cloudflare Pages publishes saves to `main` through its existing Git integration. There is no password database or secret in this repository.

## Owner setup

1. Sign in to Pages CMS with the GitHub account that manages `barberryid/yourburundiguides`.
2. Install/authorize the Pages CMS GitHub App for **only this repository**. Do not select all repositories.
3. Open `yourburundiguides`, branch `main`. The `.pages.yml` configuration supplies the forms.
4. Verify the forms, media picker, and account plan. Current Pages CMS documentation includes basic email collaborators on Free; custom roles require Pro. No paid plan is needed for the content-only configuration here.
5. In **Collaborators**, invite the email address supplied by the owner in the setup chat. Invite them as a CMS collaborator, not as a GitHub repository collaborator. Their account can edit the configured content and media but cannot manage the repository, hosting, CMS configuration, invitations, or billing. Access is stored in Pages CMS; placing an email in YAML would not grant access.
6. Ask the collaborator to sign in with their invited email and verify that the project opens. Do not create or share a common password.

The entry page is `https://www.yourburundiguides.com/admin/`. It links to hosted Pages CMS; it is not itself an authentication service. It is excluded from the sitemap and marked noindex. Authorization is enforced by Pages CMS, not by hiding this page.

## Editor workflow

Open `/admin/`, sign in with the invited email, open the project on `main`, and choose a section. For standard site sections, save only when ready to publish. For blog posts and visual stories, save as Draft until ready, then choose Published. Saves commit to GitHub and Cloudflare rebuilds the site. There is no separate owner approval step in this configuration.

Editable sections:

- Blog posts, visual stories, and their shared categories (see detailed guide below)
- Homepage introduction and featured trips
- Services and quote options
- Burundi destinations and regional tours
- Photo gallery and traveller reviews
- FAQs (including the matching structured search data)
- Gabriel and Ernest's profile details
- Public WhatsApp/contact information
- Search titles and descriptions for all eight public pages

Homepage featured trips are a separate curated list from the full destinations page; update both when the same detail appears in both. Page layouts, navigation, general page prose, and visa-page body copy remain in Astro templates. Request a developer change for those rather than editing source code in the CMS.

Upload compressed JPG, PNG or WebP images, preferably below 500 KB. New uploads receive unique names to avoid stale cached photos. After uploading, select the image in the relevant content form and save that form. Uploading alone does not add a gallery entry. Add meaningful photo descriptions. Avoid removing photos still used anywhere on the site, including fixed template images. The build validator checks references in editable content. If publishing fails, the previous successful site stays live; the owner can inspect Cloudflare build logs and restore the missing content/image.

## Maintenance

Content is stored in `src/content-data/*.json`. `src/data/*.ts` keeps typed imports for existing components. `.pages.yml` defines the editing forms and allowed media folder. Keep all three aligned when adding fields. Single-file deletion is disabled; editors can add, remove, and reorder entries inside lists. The shared image library is editable by collaborators; finer per-person media or branch restrictions require Pages CMS Pro roles.

`npm run build` first validates content, including required text, list shapes, contact formats, and local image references. JSON-LD escapes `<` so editor text cannot terminate a script tag. Images use revalidation rather than a year-long immutable cache so replacement photos update correctly.

Use `git pull --ff-only` before local edits, because CMS saves add commits to GitHub. Remove access from the project's Collaborators screen. To roll back a bad update, revert its content commit in GitHub and let Cloudflare rebuild. Do not force-push over collaborators' work.

References: [collaborator access](https://pagescms.org/docs/guides/collaborators/), [configuration](https://pagescms.org/docs/configuration/), [Cloudflare Git deployments](https://developers.cloudflare.com/pages/configuration/git-integration/).

## Blog posts, visual stories and categories

Refresh Pages CMS and open the project on `main`. The first three sections are **Blog posts**, **Web stories / media**, and **Categories (posts and stories)**. There are 30 starter post drafts and 30 starter story drafts. These are editable placeholders; there is no application cap of 30. Use **Add item** in either collection to create more. New entries default to **Draft**.

### Write and publish a post

1. Open a starter draft or click **Add item** in **Blog posts**.
2. Set the title and write/paste the article in **Post content**. Use the visual rich text editor for headings, paragraphs, links, lists and images. Source mode stores Markdown. Raw HTML scripts and embedded widgets are not rendered.
3. Keep **Publication status = Draft** and save whenever you want. Incomplete drafts do not block publication of other content.
4. Before publishing, complete the custom URL slug, SEO title, meta description, category, featured image with alt text, and publication date. All of these, plus the title and article text, are required for a published item.
5. Change status to **Published** and save. Cloudflare rebuilds the site. The post appears at `/blog/<slug>/`, on the blog index, in its category archive, and in the sitemap after a successful deployment.

The publication date is displayed metadata, **not an automatic schedule**. Setting Published publishes on the next successful build even if the date is in the future. If the build rejects an incomplete published item, correct it or return it to Draft and save; the prior deployment stays live until a successful build.

### Create a visual story

Open **Web stories / media** and fill a starter draft or click **Add item**. Complete the same title, SEO, category, cover image/alt text, slug and publication date fields as a post. Choose **1:1 — square** or **9:16 — vertical**.

In **Slides**, add and reorder as many slides as needed. For an image slide, choose its image and fill its alt text and caption. For a video slide, choose MP4/WebM video and a poster image, and fill its caption; include a transcript for spoken content. Only the media fields for the chosen slide type are required. At least one slide is needed to publish. Media is cropped to fill the selected ratio, so check the composition before publishing. Videos use native playback controls and do not autoplay.

Save as Draft while working. Set Published and save to publish at `/stories/<slug>/`. Readers can swipe, use Previous/Next, or focus the slide area and use the arrow keys. This is a regular responsive visual-story page, **not an AMP Web Story**, and does not claim Google Web Stories eligibility.

Upload compressed videos smaller than **25 MiB** to the **Story videos** library; Cloudflare Pages has a per-asset size limit. Images remain in the Images library. Uploaded files are public assets even when the referencing entry is still a draft.

### Add categories

1. Open **Categories (posts and stories)** and click **Add item**.
2. Enter a category name and a unique stable slug, such as `local-culture`; optionally add a description.
3. Save, return to your post or story, and select it from the Category picker. Reopen/refresh the entry if the new choice is not yet listed.

Categories are shared by both collections. A category page is generated only when it has published entries in that collection. Rename the displayed name freely; keep the slug stable. Before deleting a category or changing its slug, reassign any published entries that use it, otherwise validation blocks the next deployment.

### Draft visibility, URLs and maintenance

Draft status excludes an entry from website HTML, listings, category archives and sitemaps. It is **not private storage**: this GitHub repository is public, so saved drafts and their Git history can be read on GitHub. Do not store confidential text in drafts.

To unpublish, set status back to Draft and save. Its page and sitemap entry disappear on the next successful deployment, and its old URL returns the not-found page. Keep published slugs stable: changing one changes its address and does not automatically redirect the old address.

The routes and sitemap are generated from status, not from filenames. Starter filenames can remain `draft-01.json` after publication; the public URL uses the custom slug. Source entries live in `src/content-data/posts/`, `stories/`, and `categories/`. The public sitemap index is `/sitemap-index.xml`, with `/sitemap.xml` redirecting to it.

Validation commands:

```bash
npm test
npm run test:publishing
npm run build
```

The publishing test uses disposable content in a temporary directory, including publishing and unpublishing. It never changes live entries. Standard service, pricing, profile and gallery sections still publish on save without a draft state.
