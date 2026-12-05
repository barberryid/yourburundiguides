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

Open `/admin/`, sign in with the invited email, open the project on `main`, and choose a section. Save only when ready to publish: saves commit to GitHub and normally go live after Cloudflare builds the site. There is no separate owner approval step in this configuration.

Editable sections:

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
