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
<footer><div class="wrap foot"><div>${logo}<p>SEO blog writing for apartment communities.</p></div><a href="/contact/">${email}</a></div></footer></body></html>`);
}
const benefitsSection = "<section class=\"wrap section\" id=\"blogging-benefits\"><p class=\"eyebrow\">The business case for blogging</p><h2>More visibility. More opportunities to lease.</h2><p class=\"lede\">Your website should do more than display floor plans. Build a resource that helps prospective renters discover your community through search.</p><div class=\"grid\"><article class=\"card\"><h3>More Google visibility</h3><p>Useful, locally relevant articles create additional opportunities to appear in organic search results and improve ranking potential.</p></article><article class=\"card\"><h3>More impressions, clicks and views</h3><p>Search-focused topics can bring new visitors to your website and encourage them to explore additional pages.</p></article><article class=\"card\"><h3>Reach renters earlier</h3><p>Answer searches about neighborhoods, floor plans, amenities and moving before prospects decide where to tour.</p></article><article class=\"card\"><h3>More leasing opportunities</h3><p>Guide interested readers toward availability, tour scheduling and applications with relevant internal links and calls to action.</p></article><article class=\"card\"><h3>Build authority and awareness</h3><p>A growing library of accurate, helpful renter resources can strengthen your community’s online presence and credibility.</p></article><article class=\"card\"><h3>Long-term marketing value</h3><p>Unlike paid ads that stop when spending ends, useful articles can attract visitors long after publication and may reduce dependence on paid channels over time.</p></article><article class=\"card\"><h3>Fresh, useful website content</h3><p>Consistent publishing expands the range of relevant questions and keywords your website can address.</p></article><article class=\"card\"><h3>Save your team time</h3><p>We handle topic research, writing and optimization so your team can focus on residents and leasing.</p></article></div><p>Organic search results depend on competition, website quality, indexing and other factors. We do not guarantee rankings, traffic or leases.</p><p><a class=\"textlink\" href=\"/writing-services/\">Explore our apartment blog writing services ↗</a></p></section>";
const sampleFeature = `<section class="wrap section"><div class="card sample-feature"><div><p class="eyebrow">Featured writing sample</p><h2>${escape(featuredSample.title)}</h2><p>${escape(featuredSample.description)}</p></div>${button("Read the full sample", "/portfolio/" + featuredSample.slug + "/", true)}</div></section>`;
const processSection = `<section class="wrap section"><h2>How it works</h2><ol class="grid process"><li><h3>Share your goals</h3><p>Tell us about your community, your website and what prospective renters ask most often.</p></li><li><h3>Review your drafts</h3><p>We research topics and deliver drafts with SEO titles, descriptions and suggested links. Your team approves the copy and can request one revision per article.</p></li><li><h3>Publish when ready</h3><p>Your team can post the approved drafts. We can also publish with authorized access to a compatible content management system.</p></li></ol></section>`;
const prices = [['Starter',149,2,'Publish twice a month.'],['Growth',249,4,'Publish about once a week.'],['Authority',399,8,'Publish about twice a week.']];
const pricing = `<div class="grid">${prices.map(([name, cost, count, copy]) => `<article class="card plan"><h2>${name}</h2><p class="rate"><strong>$${cost}</strong> / month</p><p>${copy}</p><ul><li>${count} original articles per month</li><li>Keyword research and SEO metadata</li><li>Internal link suggestions</li><li>One revision per article</li></ul>${button('Ask about '+name, inquiryForm+'?usp=pp_url&entry.915472005='+encodeURIComponent(name+' — $'+cost+'/month'), name !== 'Growth')}</article>`).join('')}</div>`;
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
<p>All sales are final, subject to applicable law and exceptions in your signed agreement. Search indexing, rankings, website traffic, leads, leases and revenue are not guaranteed.</p></section>`;
const cards = (items, base) => `<div class="grid">${items.map(({slug, title, description, category}) => `<article class="card story"><p class="eyebrow">${escape(category)}</p><h2><a href="${base}${slug}/">${escape(title)}</a></h2><p>${escape(description)}</p><a class="textlink" href="${base}${slug}/" aria-label="Read ${escape(title)}">Read article ↗</a></article>`).join('')}</div>`;
page('/', 'SEO blog writing for apartment communities', 'Monthly apartment blog writing for leasing and property management teams. Original articles, keyword research and SEO metadata from $149 per month.', `
<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Multifamily content studio</p><h1>Blog content built for <em>apartment communities.</em></h1><p class="lede">Help renters discover your community and get answers before they tour. Our writing draws on more than 20 years of experience in real estate and apartment leasing.</p><div class="actions">${button('Request a free sample', '/contact/')}${button('See our published work', '/portfolio/#published-work', true)}</div><p>Share your community name and one question your renters ask. If it’s a fit, we’ll write a complimentary sample for your property.</p></div>
<div class="art" aria-hidden="true"><div class="building"></div><div class="art-caption"><span>Apartment Blog Co.</span><span>Multifamily editorial studio</span></div></div></div></section>
${benefitsSection}
${sampleFeature}
<section class="wrap section"><p class="eyebrow">What we do</p><h2>Why apartment blogs matter.</h2><p class="lede">Renters often have questions about layouts, parking, pets and move-in costs before they’re ready to book a tour. We turn the questions leasing teams hear every day into searchable guides that give prospects clear answers and a next step, whether that’s comparing floor plans or scheduling a visit. Your team can share the same guides in follow-up emails.</p><p><a class="textlink" href="/blog/why-apartment-blogging/">Read how blogging supports apartment leasing ↗</a></p><div class="grid services"><article><h3>Local guides</h3><p>Help prospective residents get to know the area around your community.</p></article><article><h3>Renter resources</h3><p>Answer questions about touring, layouts and move-in day.</p></article><article><h3>Community features</h3><p>Show how your floor plans and amenities fit into everyday life.</p></article></div></section>
<section class="wrap section"><p class="eyebrow">Monthly packages</p><h2>Choose your publishing pace.</h2>${pricing}<p><a class="textlink" href="/pricing/">See all package details ↗</a></p></section>
${processSection}
<section class="wrap section"><p class="eyebrow">The journal</p><h2>Multifamily marketing insights.</h2>${cards(articles.slice(0,3),'/blog/')}</section><div class="wrap">${cta}</div>`);
page('/writing-services/', 'Apartment blog writing services', 'Professional SEO blog writing for apartment communities and property management companies. Explore benefits, our writing process and monthly packages.', `<div class="wrap">${intro('Professional multifamily writing','Apartment blog writing services.','Turn renter questions into helpful, search-focused content that reflects your property and gives prospective residents a reason to explore your website.')}<section class="section narrow"><h2>Does your community need better website content?</h2><ul><li>Is your blog inactive because your leasing team is too busy?</li><li>Are you relying heavily on paid advertising and listing websites?</li><li>Are you unsure which topics and search phrases to target?</li><li>Do you want articles that accurately reflect your community rather than generic rental advice?</li></ul><p>Apartment Blog Co. specializes exclusively in apartment industry blogging, drawing on more than 20 years of real estate and apartment leasing experience.</p>${button('Request a free sample','/contact/')}</section></div>${benefitsSection}<section class="wrap section"><h2>What we write for your community</h2><div class="grid"><article class="card"><h3>Neighborhood guides</h3><p>Example: Living in your neighborhood: a guide to shopping, dining and transportation.</p></article><article class="card"><h3>Community and amenity features</h3><p>Example: Discover the features that make everyday living more convenient at your community.</p></article><article class="card"><h3>Floor plan and renter guides</h3><p>Example: What to consider when searching for two-bedroom apartments in your city.</p></article></div></section><section class="wrap section"><h2>Included in every package</h2><div class="card"><ul><li>Keyword and topic research tailored to your property and market</li><li>Original articles, typically 500–800 words</li><li>SEO titles, headings and meta descriptions</li><li>Relevant internal link suggestions and calls to action</li><li>One revision per article and client approval before publication</li><li>Delivery of final copy or publishing with authorized compatible CMS access</li></ul></div></section>${processSection}<section class="wrap section"><h2>Choose your monthly package</h2>${pricing}<p>No setup fees or long-term commitment. <a href="/pricing/">See billing and service terms.</a></p></section><section class="wrap section narrow"><h2>Frequently asked questions</h2><details><summary>Will blogging guarantee higher Google rankings?</summary><p>No. Relevant content creates search opportunities, but results depend on competition, indexing and the overall website.</p></details><details><summary>Can you write for multiple communities?</summary><p>Yes. Contact us to discuss each property’s content needs and package selection.</p></details><details><summary>Can we review articles before publication?</summary><p>Yes. Each article includes one revision and is submitted for approval.</p></details><details><summary>Can we see a sample first?</summary><p>Qualified prospects can request a complimentary property-specific article without obligation.</p></details></section>${sampleFeature}<div class="wrap">${cta}</div>`);
page('/pricing/', 'Monthly apartment blog pricing', 'Compare Starter at $149, Growth at $249 and Authority at $399 monthly for professionally written apartment blog content.', `<div class="wrap">${intro('Monthly packages','Apartment blog pricing.','Choose how often you want to publish. Every package includes original writing, keyword research, SEO titles and descriptions, and internal link suggestions.')}${pricing}${paymentOptions}<section class="section narrow"><h2>What’s included</h2><p>Articles are typically 500–800 words. We deliver drafts for your review and include one revision per article. Publishing is available with authorized access to a compatible content management system.</p></section>${billingTerms}${cta}</div>${processSection}`);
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
