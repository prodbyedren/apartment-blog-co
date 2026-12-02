# Apartment Blog Co.

A dependency-free static marketing site. Node.js 20 or later is required.

## Preview

Run `node build.mjs`, then `python3 -m http.server 4173 --directory dist`.

## Publish an article

In GitHub, add a JSON file to `content/articles/`. Its lowercase, hyphenated filename becomes the URL. Copy an existing article and edit its title, description, category and sections. Each section is an array with a heading followed by one or more paragraphs. Set the optional `date` to the publication date in YYYY-MM-DD format. Commit to `main` to publish after the Cloudflare Pages Git integration is connected. The build adds the article to the blog, related links and sitemap automatically.

## Cloudflare Pages

Import this GitHub repository as a Pages project with production branch `main`, framework preset **None**, build command `node build.mjs`, output directory `dist`, and repository root as the root directory. Use the free plan. The built-in canonical origin is `https://apartment-blog-co.pages.dev`. If Cloudflare assigns a different hostname or you add a custom domain, set the `SITE_URL` build variable to the final production origin and redeploy. Branch previews include a noindex directive.

Once live, verify `/sitemap.xml` and `/robots.txt` on the production host. Add the production URL as a URL-prefix property in Google Search Console, verify ownership, and submit `sitemap.xml`.

The inquiry form prepares a draft on the page. Visitors can copy it or open a prefilled Gmail compose window, then send it themselves. The website does not store submissions or send email.

## Direct inquiry delivery

Create and verify a Formspree form for the business inbox. In Cloudflare Pages, add the form ID (the part after `/f/`) as the production build variable `FORMSPREE_FORM_ID` and redeploy. The contact form will submit directly through Formspree after the next build. Until the variable is set, the contact page provides its on-page email draft and copy flow.
