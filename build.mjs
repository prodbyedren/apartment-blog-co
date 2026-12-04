import { mkdir, readFile, readdir, rm, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const output = 'dist';
const site = new URL(process.env.SITE_URL || 'https://apartment-blog-co.pages.dev').origin;
const preview = Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main'));
const brand = 'Apartment Blog Co.';
const email = 'apartmentblogco@gmail.com';
const routes = [['/writing-services/', 'Writing Services'], ['/pricing/', 'Pricing'], ['/portfolio/', 'Portfolio'], ['/blog/', 'Blog'], ['/contact/', 'Contact'], ['/get-started/', 'Get Started']];
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const read = async (file) => JSON.parse(await readFile(file, 'utf8'));
const articles = await Promise.all((await readdir('content/articles')).filter((file) => file.endsWith('.json')).map(async (file) => ({
  ...await read(join('content/articles', file)), slug: file.slice(0,-5)
})));
articles.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title));
const samples = await read('content/samples.json');
const featuredSample = samples.find(({slug}) => slug === 'plano-apartment-search');
const inquiryForm = 'https://docs.google.com/forms/d/e/1FAIpQLScHRhtAh1fnETZthKK8o7rmBUwgf5GxhB9Ln4hJjWhxFA354g/viewform';

const button = (label, href, secondary = false) => `<a class="button${secondary ? ' outline' : ''}" href="${escape(href)}">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const logo = `<a class="brand" href="/"><span class="mark" aria-hidden="true">▥</span>${brand}</a>`;
const intro = (label, title, copy) => `<section class="intro"><p class="eyebrow">${label}</p><h1>${title}</h1><p class="lede">${copy}</p></section>`;
const cta = `<section class="callout"><div><p class="eyebrow">Complimentary sample</p><h2>See what we’d write for your community.</h2></div>${button('Request a sample', '/contact/')}</section>`;
const pages = new Map();
function page(path, title, description, body, article, error = false) {
  const url = site + path;
  const heading = title + ' | ' + brand;
  const schema = article && JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title,
    description, url, mainEntityOfPage: url, inLanguage: 'en-US',
    author: {'@type':'Organization', name: brand, url: site},
    publisher: {'@type':'Organization', name: brand, url: site},
    ...(article.date ? {datePublished: article.date} : {})
  }).replaceAll('<', '\\u003c');
  const navigation = routes.map(([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  pages.set(path, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(heading)}</title><meta name="description" content="${escape(description)}">
${preview || error ? '<meta name="robots" content="noindex">' : ''}
${error ? '' : `<link rel="canonical" href="${escape(url)}"><meta property="og:url" content="${escape(url)}">`}
<meta property="og:title" content="${escape(heading)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${article ? 'article' : 'website'}">
<link rel="stylesheet" href="/style.css"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
${schema ? `<script type="application/ld+json">${schema}</script>` : ''}</head>
<body><a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap bar">${logo}<nav aria-label="Main navigation">${navigation}</nav></div></header>
<main id="main">${body}</main>
<footer><div class="wrap foot"><div>${logo}<p>SEO blog writing for apartment communities.</p></div><div><a href="/contact/">${email}</a><p><a href="tel:+19727483705">+1 972-748-3705</a></p></div></div></footer></body></html>`);
}
const benefitsSection = `<section class="wrap section" id="blogging-benefits"><p class="eyebrow">The business case for blogging</p><h2>Potential benefits of professional blogging</h2><div class="grid"><article class="card"><h3>Google visibility and organic traffic</h3><p>Create opportunities for relevant keyword rankings, impressions, clicks and website visits.</p></article><article class="card"><h3>Direct rental inquiries and bookings</h3><p>Help prospective renters discover your property, explore availability and request tours or reservations.</p></article><article class="card"><h3>Reduce reliance on third-party listings</h3><p>Build an owned content library that may reduce dependence on listing websites and paid advertising over time.</p></article><article class="card"><h3>Support occupancy and revenue goals</h3><p>Align targeted content with leasing priorities and direct booking opportunities.</p></article><article class="card"><h3>Reach relocating and international renters</h3><p>Answer practical questions about relocation, corporate housing and international accommodation where relevant.</p></article><article class="card"><h3>AI-powered search visibility</h3><p>Create useful, accurate content that supports discovery opportunities in conversational and AI-powered search.</p></article><article class="card"><h3>Brand awareness and long-term value</h3><p>Build a credible online resource that can attract readers long after publication.</p></article><article class="card"><h3>Save leasing staff time</h3><p>We handle content creation and help answer frequently asked renter questions.</p></article><article class="card"><h3>Monitor blog performance</h3><p>With authorized Google Search Console and Google Analytics access, we review available search and engagement data to guide future topics.</p></article></div><p>SEO results vary based on competition, market conditions and website performance.</p></section>`;
const sampleFeature = `<section class="wrap section"><div class="card sample-feature"><div><p class="eyebrow">Featured writing sample</p><h2>${escape(featuredSample.title)}</h2><p>${escape(featuredSample.description)}</p></div>${button("Read the full sample", "/portfolio/" + featuredSample.slug + "/", true)}</div></section>`;
const processSection = `<section class="wrap section"><h2>How it works</h2><ol class="grid process"><li><h3>Share your goals</h3><p>Tell us about your community, your website and what prospective renters ask most often.</p></li><li><h3>Review your drafts</h3><p>We research topics and deliver drafts with SEO titles, descriptions and suggested links. Your team approves the copy and can request one revision per article.</p></li><li><h3>Publish when ready</h3><p>Your team can post the approved drafts. We can also publish with authorized access to a compatible content management system.</p></li></ol></section>`;
const prices = [['Starter',149,2,'Publish twice a month.'],['Growth',249,4,'Publish about once a week.'],['Authority',399,8,'Publish about twice a week.']];
const pricing = `<div class="grid">${prices.map(([name, cost, count, copy]) => `<article class="card plan"><h2>${name}</h2><p class="rate"><strong>$${cost}</strong> / month</p><p>${copy}</p><p><strong>${count} original articles per month</strong></p>${button('Ask about '+name, inquiryForm+'?usp=pp_url&entry.915472005='+encodeURIComponent(name+' — $'+cost+'/month'), name !== 'Growth')}</article>`).join('')}</div><p>Every package includes keyword research, SEO metadata, internal link suggestions, one revision per article and performance monitoring with authorized analytics access.</p>`;
const questionnaire = `<div class="card narrow"><h2>Client questionnaire</h2>
<p>Share your property details, marketing goals and preferred package, or ask about a complimentary sample.</p>
${button('Open client questionnaire', inquiryForm)}
<p>Submitting the questionnaire does not start billing or constitute a signed service agreement.</p></div>`;
const paymentOptions = `<section id="payment-options" class="section narrow"><h2>Payment options</h2><ul>
<li><strong>Monthly card subscription.</strong> Pay for the first month and authorize monthly card renewals through Square.</li>
<li><strong>One month only.</strong> Pay once by card or, when available, ACH bank transfer through Square.</li>
<li><strong>Monthly ACH.</strong> Request a client-specific recurring Square invoice to authorize bank payments.</li>
</ul><p>We confirm your plan and signed service agreement before sending your payment link or invoice.</p>
${button('Get started', '/get-started/')}</section>`;
const billingTerms = `<section class="section narrow"><h2>Billing and service terms</h2>
<p>Payment is due before work begins. Service is month-to-month with no long-term commitment. There are no setup fees, late fees, interest, reinstatement fees or nonpayment penalties. To stop a renewal, email <a href="mailto:${email}">${email}</a> before the next scheduled charge.</p>
<p>A failed or missed payment automatically terminates the service agreement and work stops immediately. We cancel future recurring billing when the agreement ends. Reinstatement requires full payment and mutual confirmation, subject to availability.</p>
<p>All sales are final, subject to applicable law and exceptions in your signed agreement. SEO results vary based on competition, market conditions and website performance.</p></section>`;
const cards = (items, base) => `<div class="grid">${items.map(({slug, title, description, category}) => `<article class="card story"><p class="eyebrow">${escape(category)}</p><h2><a href="${base}${slug}/">${escape(title)}</a></h2><p>${escape(description)}</p><a class="textlink" href="${base}${slug}/" aria-label="Read ${escape(title)}">Read article ↗</a></article>`).join('')}</div>`;
page('/', 'SEO blog writing for apartment communities', 'Monthly apartment blog writing for leasing and property management teams. Original articles, keyword research and SEO metadata from $149 per month.', `
<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Multifamily content studio</p><h1>Professional blogging. <em>Exclusively for the apartment industry.</em></h1><p class="lede">Help renters discover your community with professional SEO articles. More than 20 years of industry experience. Packages from $149/month.</p><div class="actions">${button('Request a free blog article', '/contact/')}${button('See our published work', '/portfolio/#published-work', true)}</div><p>Try a complimentary property-specific article, with no obligation.</p></div>
<div class="art" aria-hidden="true"><div class="building"></div><div class="art-caption"><span>Apartment Blog Co.</span><span>Multifamily editorial studio</span></div></div></div></section>
${benefitsSection}
<section class="wrap section"><p class="eyebrow">Monthly packages</p><h2>Choose your publishing pace.</h2>${pricing}<p><a class="textlink" href="/pricing/">See all package details ↗</a></p></section>
${sampleFeature}
${processSection}
<section class="wrap section"><p><a class="textlink" href="/blog/">Explore our multifamily marketing articles ↗</a></p></section><div class="wrap">${cta}</div>`);
page('/writing-services/', 'Apartment blog writing services', 'Professional SEO blog writing for apartment communities and property management companies. Explore benefits, our writing process and monthly packages.', `<div class="wrap">${intro('Professional multifamily writing','Apartment blog writing services.','Turn renter questions into helpful, search-focused content that reflects your property and gives prospective residents a reason to explore your website.')}<section class="section narrow"><h2>Does your community need better website content?</h2><ul><li>Is your blog inactive because your leasing team is too busy?</li><li>Are you relying heavily on paid advertising and listing websites?</li><li>Are you unsure which topics and search phrases to target?</li><li>Do you want articles that accurately reflect your community rather than generic rental advice?</li></ul><p>Apartment Blog Co. specializes exclusively in apartment industry blogging, drawing on more than 20 years of real estate and apartment leasing experience.</p>${button('Request a free sample','/contact/')}</section></div>${benefitsSection}<section class="wrap section"><h2>What we write for your community</h2><div class="grid"><article class="card"><h3>Neighborhood guides</h3><p>Example: Living in your neighborhood: a guide to shopping, dining and transportation.</p></article><article class="card"><h3>Community and amenity features</h3><p>Example: Discover the features that make everyday living more convenient at your community.</p></article><article class="card"><h3>Floor plan and renter guides</h3><p>Example: What to consider when searching for two-bedroom apartments in your city.</p></article></div></section><section class="wrap section"><h2>Included in every package</h2><div class="card"><ul><li>Keyword and topic research tailored to your property and market</li><li>Original articles, typically 500–800 words</li><li>SEO titles, headings and meta descriptions</li><li>Relevant internal link suggestions and calls to action</li><li>One revision per article and client approval before publication</li><li>Delivery of final copy or publishing with authorized compatible CMS access</li><li>Blog performance monitoring using Google Search Console and Google Analytics, when authorized access and data are available</li></ul></div></section>${processSection}<section class="wrap section"><h2>Choose your monthly package</h2>${pricing}<p>No setup fees or long-term commitment. <a href="/pricing/">See billing and service terms.</a></p></section><section class="wrap section narrow"><h2>Frequently asked questions</h2><details><summary>What affects Google search performance?</summary><p>Relevant content creates search opportunities, but results depend on competition, indexing and the overall website.</p></details><details><summary>Can you monitor which blog articles perform well?</summary><p>Yes. With authorized access to your existing Google Search Console and Google Analytics properties, we can review article-level search visibility, clicks, average search position, traffic and engagement to guide future content. Monitoring is subject to available data and does not include analytics installation; SEO results vary.</p></details><details><summary>Can you write for multiple communities?</summary><p>Yes. Contact us to discuss each property’s content needs and package selection.</p></details><details><summary>Can we review articles before publication?</summary><p>Yes. Each article includes one revision and is submitted for approval.</p></details><details><summary>Can we see a sample first?</summary><p>Qualified prospects can request a complimentary property-specific article without obligation.</p></details></section>${sampleFeature}<div class="wrap">${cta}</div>`);
page('/pricing/', 'Monthly apartment blog pricing', 'Compare Starter at $149, Growth at $249 and Authority at $399 monthly for professionally written apartment blog content.', `<div class="wrap">${intro('Monthly packages','Apartment blog pricing.','Choose how often you want to publish. Every package includes original writing, keyword research, SEO titles and descriptions, and internal link suggestions.')}${pricing}${paymentOptions}<section class="section narrow"><h2>What’s included</h2><p>Articles are typically 500–800 words. We deliver drafts for your review and include one revision per article. Publishing is available with authorized access to a compatible content management system. With authorized access to Google Search Console and Google Analytics, we can monitor blog performance and use the insights to guide future topics.</p></section>${billingTerms}${cta}</div>${processSection}`);
page('/portfolio/', 'Apartment blog writing portfolio', 'Read sample apartment blog articles on local apartment searches, pet-friendly living and community amenities.', `<div class="wrap">${intro('Writing portfolio','See our work.','Read sample articles showing how we write about local apartment searches, amenities and everyday renter questions.')}<section id="published-work" class="card sample-feature"><div><p class="eyebrow">Published work</p><h2>Second Chance Leasing Dallas</h2><p>Explore published renter guides, neighborhood articles, and second-chance leasing resources for Dallas–Fort Worth and Houston.</p></div>${button('Visit the live blog', 'https://www.secondchanceleasingdallas.com/blog', true)}</section>${cards(samples,'/portfolio/')}${cta}</div>`);
page('/blog/', 'Multifamily marketing blog', 'Practical ideas for apartment marketing, leasing content and planning a consistent community blog.', `<div class="wrap">${intro('The journal','Multifamily marketing insights.','Practical advice for apartment marketers and leasing teams planning their next article.')}${cards(articles,'/blog/')}${cta}</div>`);
page('/contact/', 'Contact and request an apartment blog sample', 'Contact Apartment Blog Co. about monthly blog writing or request a complimentary article for your apartment community.', `<div class="wrap">${intro('Contact','Let’s talk about your community.','Tell us what you’d like your blog to cover. Qualified prospective clients can request a complimentary sample article.')}
${questionnaire}<section class="section narrow"><h2>Ready to become a client?</h2>${button('Get started','/get-started/')}</section></div>`);
page('/get-started/', 'Get started with Apartment Blog Co.', 'Share your community details, choose an apartment blog writing package and start your client inquiry.', `<div class="wrap">${intro('Get started','Start your apartment blog.','Complete the questionnaire with the details you have. We’ll confirm your scope and service agreement before sending payment instructions.')}${questionnaire}<section class="section narrow"><h2>Choose your package</h2>${pricing}<p>Pay monthly by card, pay for one month, or request ACH bank payments. <a class="textlink" href="/pricing/#payment-options">See payment options and service terms ↗</a></p></section></div>`);
for (const [items, base, label] of [[articles,'/blog/','Blog'],[samples,'/portfolio/','Portfolio']]) {
  for (const item of items) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) throw new Error('Invalid article slug: '+item.slug);
    const sections = item.sections.map(([heading, ...paragraphs]) => `<section><h2>${escape(heading)}</h2>${paragraphs.map((p) => `<p>${escape(p)}</p>`).join('')}</section>`).join('');
    const related = items.filter(({slug}) => slug !== item.slug).slice(0,2).map(({slug,title}) => `<li><a href="${base}${slug}/">${escape(title)}</a></li>`).join('');
    page(base+item.slug+'/',item.title,item.description,`<div class="wrap"><article class="prose"><a class="textlink" href="${base}">← Back to ${label.toLowerCase()}</a><header><p class="eyebrow">${base === '/portfolio/' ? 'Writing sample · ' : ''}${escape(item.category)}</p><h1>${escape(item.title)}</h1><p class="lede">${escape(item.description)}</p><p>By ${brand}${item.date ? ` · <time datetime="${escape(item.date)}">${escape(item.date)}</time>` : ''}</p></header>${sections}${related ? `<section><h2>Related reading</h2><ul>${related}</ul></section>` : ''}</article>${cta}</div>`,item);
  }
}
page('/404.html','Page unavailable','This page could not be found.',`<div class="wrap">${intro('404','Page unavailable.','Find our articles and writing samples from the homepage.')}${button('Go to homepage','/')}</div>`,null,true);

await rm(output,{recursive:true,force:true});
async function save(path, data) {
  const file = join(output,path);
  await mkdir(dirname(file),{recursive:true});
  await writeFile(file,data);
}
for (const [path, markup] of pages) await save(path === '/404.html' ? '404.html' : path.slice(1)+'index.html',markup);
for (const file of ['style.css','favicon.svg']) await copyFile(file,join(output,file));
const redirects = routes.map(([path]) => [path.slice(0,-1),path]);
redirects.push(...articles.map(({slug}) => ['/'+slug,'/blog/'+slug+'/']));
await save('_redirects', redirects.map(([from,to]) => `${from}.html ${to} 301\n${from} ${to} 301`).join('\n')+'\n');
await save('robots.txt', `User-agent: *\nAllow: /\n${preview ? '' : 'Sitemap: '+site+'/sitemap.xml\n'}`);
const indexable = [...pages.keys()].filter((path) => path !== '/404.html');
await save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((path) => `  <url><loc>${escape(site+path)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${pages.size} pages in ${output}`);
