import { mkdir, readFile, readdir, rm, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const output = 'dist';
const site = new URL(process.env.SITE_URL || 'https://apartment-blog-co.pages.dev').origin;
const preview = Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main'));
const brand = 'Apartment Blog Co.';
const email = 'apartmentblogco@gmail.com';
const routes = [['/pricing/', 'Pricing'], ['/portfolio/', 'Portfolio'], ['/blog/', 'Blog'], ['/contact/', 'Contact']];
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
const sampleFeature = `<section class="wrap section"><div class="card sample-feature"><div><p class="eyebrow">Featured writing sample</p><h2>${escape(featuredSample.title)}</h2><p>${escape(featuredSample.description)}</p></div>${button("Read the full sample", "/portfolio/" + featuredSample.slug + "/", true)}</div></section>`;
const processSection = `<section class="wrap section"><h2>How it works</h2><ol class="grid process"><li><h3>Share your goals</h3><p>Tell us about your community, your website and what prospective renters ask most often.</p></li><li><h3>Review your drafts</h3><p>We research topics and deliver drafts with SEO titles, descriptions and suggested links. Your team approves the copy and can request one revision per article.</p></li><li><h3>Publish when ready</h3><p>Your team can post the approved drafts. We can also publish with authorized access to a compatible content management system.</p></li></ol></section>`;
const prices = [['Starter',149,2,'Build a steady publishing rhythm.'],['Growth',249,4,'Publish an article each week.'],['Authority',399,8,'Cover more topics across your market.']];
const pricing = `<div class="grid">${prices.map(([name, cost, count, copy]) => `<article class="card plan"><h2>${name}</h2><p class="rate"><strong>$${cost}</strong> / month</p><p>${copy}</p><ul><li>${count} original articles per month</li><li>Keyword research and SEO metadata</li><li>Internal link suggestions</li><li>One revision per article</li></ul>${button('Ask about '+name, inquiryForm+'?usp=pp_url&entry.915472005='+encodeURIComponent(name+' — $'+cost+'/month'), name !== 'Growth')}</article>`).join('')}</div>`;
const cards = (items, base) => `<div class="grid">${items.map(({slug, title, description, category}) => `<article class="card story"><p class="eyebrow">${escape(category)}</p><h2><a href="${base}${slug}/">${escape(title)}</a></h2><p>${escape(description)}</p><a class="textlink" href="${base}${slug}/" aria-label="Read ${escape(title)}">Read article ↗</a></article>`).join('')}</div>`;
page('/', 'SEO blog writing for apartment communities', 'Monthly apartment blog writing for leasing and property management teams. Original articles, keyword research and SEO metadata from $149 per month.', `
<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Multifamily content studio</p><h1>Blog content built for <em>apartment communities.</em></h1><p class="lede">Help renters discover your community and get answers before they tour. We research and write search-friendly articles while your team focuses on leasing.</p><div class="actions">${button('Request a free sample', '/contact/')}${button('Explore our work', '/portfolio/', true)}</div></div>
<div class="art" aria-hidden="true"><div class="building"></div><div class="art-caption"><span>Apartment Blog Co.</span><span>Multifamily editorial studio</span></div></div></div></section>
${sampleFeature}
<section class="wrap section"><p class="eyebrow">What we do</p><h2>Content your leasing team can use.</h2><div class="grid services"><article><h3>Local guides</h3><p>Help prospective residents get to know the area around your community.</p></article><article><h3>Renter resources</h3><p>Answer questions about touring, layouts and move-in day.</p></article><article><h3>Community features</h3><p>Show how your floor plans and amenities fit into everyday life.</p></article></div></section>
<section class="wrap section"><p class="eyebrow">Monthly packages</p><h2>Choose your publishing pace.</h2>${pricing}<p><a class="textlink" href="/pricing/">See all package details ↗</a></p></section>
${processSection}
<section class="wrap section"><p class="eyebrow">The journal</p><h2>Multifamily marketing insights.</h2>${cards(articles.slice(0,3),'/blog/')}</section><div class="wrap">${cta}</div>`);
page('/pricing/', 'Monthly apartment blog pricing', 'Compare Starter at $149, Growth at $249 and Authority at $399 monthly for professionally written apartment blog content.', `<div class="wrap">${intro('Monthly packages','Apartment blog pricing.','Choose how often you want to publish. Every package includes original writing, keyword research, SEO titles and descriptions, and internal link suggestions.')}${pricing}<section class="section narrow"><h2>What’s included</h2><p>Articles are typically 500–800 words. We deliver drafts for your review and include one revision per article. Publishing is available with authorized access to a compatible content management system.</p><p>No setup fee. Month-to-month service.</p></section>${cta}</div>${processSection}`);
page('/portfolio/', 'Apartment blog writing portfolio', 'Read sample apartment blog articles on local apartment searches, pet-friendly living and community amenities.', `<div class="wrap">${intro('Writing portfolio','See our work.','Read sample articles showing how we write about local apartment searches, amenities and everyday renter questions.')}${cards(samples,'/portfolio/')}${cta}</div>`);
page('/blog/', 'Multifamily marketing blog', 'Practical ideas for apartment marketing, leasing content and planning a consistent community blog.', `<div class="wrap">${intro('The journal','Multifamily marketing insights.','Practical advice for apartment marketers and leasing teams planning their next article.')}${cards(articles,'/blog/')}${cta}</div>`);
page('/contact/', 'Contact and request an apartment blog sample', 'Contact Apartment Blog Co. about monthly blog writing or request a complimentary article for your apartment community.', `<div class="wrap">${intro('Contact','Let’s talk about your community.','Tell us what you’d like your blog to cover. Qualified prospective clients can request a complimentary sample article.')}
<div class="card narrow"><h2>Send a client inquiry</h2><p>Share your community details and the writing support you’re looking for. Submit your response in Google Forms.</p>${button("Open inquiry form", inquiryForm)}</div></div>`);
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
+cost+'/month'), name !== 'Growth')}</article>`).join('')}</div>`;
const cards = (items, base) => `<div class="grid">${items.map(({slug, title, description, category}) => `<article class="card story"><p class="eyebrow">${escape(category)}</p><h2><a href="${base}${slug}/">${escape(title)}</a></h2><p>${escape(description)}</p><a class="textlink" href="${base}${slug}/" aria-label="Read ${escape(title)}">Read article ↗</a></article>`).join('')}</div>`;
page('/', 'SEO blog writing for apartment communities', 'Monthly apartment blog writing for leasing and property management teams. Original articles, keyword research and SEO metadata from $149 per month.', `
<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">Multifamily content studio</p><h1>Blog content built for <em>apartment communities.</em></h1><p class="lede">Help renters discover your community and get answers before they tour. We research and write search-friendly articles while your team focuses on leasing.</p><div class="actions">${button('Request a free sample', '/contact/')}${button('Explore our work', '/portfolio/', true)}</div></div>
<div class="art" aria-hidden="true"><div class="building"></div><div class="art-caption"><span>Apartment Blog Co.</span><span>Multifamily editorial studio</span></div></div></div></section>
${sampleFeature}
<section class="wrap section"><p class="eyebrow">What we do</p><h2>Content your leasing team can use.</h2><div class="grid services"><article><h3>Local guides</h3><p>Help prospective residents get to know the area around your community.</p></article><article><h3>Renter resources</h3><p>Answer questions about touring, layouts and move-in day.</p></article><article><h3>Community features</h3><p>Show how your floor plans and amenities fit into everyday life.</p></article></div></section>
<section class="wrap section"><p class="eyebrow">Monthly packages</p><h2>Choose your publishing pace.</h2>${pricing}<p><a class="textlink" href="/pricing/">See all package details ↗</a></p></section>
${processSection}
<section class="wrap section"><p class="eyebrow">The journal</p><h2>Multifamily marketing insights.</h2>${cards(articles.slice(0,3),'/blog/')}</section><div class="wrap">${cta}</div>`);
page('/pricing/', 'Monthly apartment blog pricing', 'Compare Starter at $149, Growth at $249 and Authority at $399 monthly for professionally written apartment blog content.', `<div class="wrap">${intro('Monthly packages','Apartment blog pricing.','Choose how often you want to publish. Every package includes original writing, keyword research, SEO titles and descriptions, and internal link suggestions.')}${pricing}<section class="section narrow"><h2>What’s included</h2><p>Articles are typically 500–800 words. We deliver drafts for your review and include one revision per article. Publishing is available with authorized access to a compatible content management system.</p><p>No setup fee. Month-to-month service.</p></section>${cta}</div>${processSection}`);
page('/portfolio/', 'Apartment blog writing portfolio', 'Read sample apartment blog articles on local apartment searches, pet-friendly living and community amenities.', `<div class="wrap">${intro('Writing portfolio','See our work.','Read sample articles showing how we write about local apartment searches, amenities and everyday renter questions.')}${cards(samples,'/portfolio/')}${cta}</div>`);
page('/blog/', 'Multifamily marketing blog', 'Practical ideas for apartment marketing, leasing content and planning a consistent community blog.', `<div class="wrap">${intro('The journal','Multifamily marketing insights.','Practical advice for apartment marketers and leasing teams planning their next article.')}${cards(articles,'/blog/')}${cta}</div>`);
page('/contact/', 'Contact and request an apartment blog sample', 'Contact Apartment Blog Co. about monthly blog writing or request a complimentary article for your apartment community.', `<div class="wrap">${intro('Contact','Let’s talk about your community.','Tell us what you’d like your blog to cover. Qualified prospective clients can request a complimentary sample article.')}
<div class="card narrow"><h2>Send a client inquiry</h2><p>Share your community details and the writing support you’re looking for. Submit your response in Google Forms.</p>${button("Open inquiry form", inquiryForm)}</div></div>`);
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
