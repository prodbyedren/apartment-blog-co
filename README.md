# Apartment Blog Co.

A dependency-free static marketing site. Node.js 20 or later is required.

## Preview

Run `node build.mjs`, then `python3 -m http.server 4173 --directory dist`.

## Publish an article

In GitHub, add a JSON file to `content/articles/`. Its lowercase, hyphenated filename becomes the URL. Copy an existing article and edit its title, description, category and sections. Each section is an array with a heading followed by one or more paragraphs. Set the optional `date` to the publication date in YYYY-MM-DD format. Commit to `main` to publish after the Cloudflare Pages Git integration is connected. The build adds the article to the blog, related links and sitemap automatically.

## Cloudflare Pages

Import this GitHub repository as a Pages project with production branch `main`, framework preset **None**, build command `node build.mjs`, output directory `dist`, and repository root as the root directory. Use the free plan. The built-in canonical origin is `https://apartment-blog-co.pages.dev`. If Cloudflare assigns a different hostname or you add a custom domain, set the `SITE_URL` build variable to the final production origin and redeploy. Branch previews include a noindex directive.

Once live, verify `/sitemap.xml` and `/robots.txt` on the production host. Add the production URL as a URL-prefix property in Google Search Console, verify ownership, and submit `sitemap.xml`.

The Contact page links to the published Google Form owned by Apartment Blog Co. Responses are available from the form editor in Google Forms.

## Blog website demonstrations

The three sites under `/demos/` use `demo-sites.mjs`, `demo-sites.css`, and one configuration in `content/demos/` for each property. They show distinct styles for multifamily apartments, furnished stays and Senior Apartment Communities. Each configuration holds its navigation topics, images, editorial articles and sample inquiry content. Unsplash source pages are recorded with each image. Demonstration sites carry a fictional-property notice and a `noindex` directive.

For a client build, start with the closest theme and have the property supply or approve its assets, verified details and categories. Adapt the shared layout to the client’s domain and connect the calls to action to the client’s leasing or booking pages. Replace the demonstration copy, sample inquiry and indexing settings with the approved production versions before launch. Deploy through the client's authorized hosting account within its plan terms.

Production redeployment: push a commit to `main` or retry the production deployment in Cloudflare Pages.
