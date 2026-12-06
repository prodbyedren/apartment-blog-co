const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

export const demoPath = (demo) => `/demos/${demo.slug}/`;
const articlePath = (demo, article) => `${demoPath(demo)}journal/${article.slug}/`;
const topicPath = (demo, topic) => `${demoPath(demo)}topics/${topic}/`;
const actionPath = (demo) => `${demoPath(demo)}${demo.action.slug}/`;
const photoUrl = (photo, width) => `https://images.unsplash.com/photo-${photo.id}?auto=format&fit=crop&w=${width}&q=76`;

function image(photo, {priority = false, wide = false} = {}) {
  const sizes = wide ? '(max-width: 760px) 100vw, 1040px' : '(max-width: 760px) 100vw, 420px';
  const srcset = [480, 800, 1280].map((width) => `${escape(photoUrl(photo, width))} ${width}w`).join(', ');
  return `<img src="${escape(photoUrl(photo, wide ? 800 : 480))}" srcset="${srcset}" sizes="${sizes}" alt="${escape(photo.alt)}" width="1280" height="800" decoding="async" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

function photoCredit(photo) {
  return `<figcaption>Illustrative photography · <a href="${escape(photo.source)}">Unsplash photo</a></figcaption>`;
}

function layout(demo, {origin, path, title, description, content, heroPhoto}) {
  const url = origin + path;
  const pageTitle = title.includes(demo.name) ? title : `${title} | ${demo.name}`;
  const home = demoPath(demo);
  const actionLabel = escape(demo.action.label);
  const navLink = (href, label, className = '') => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}${className ? ` class="${className}"` : ''}>${label}</a>`;
  const photo = heroPhoto || demo.photos.hero;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="${escape(url)}">
<meta property="og:title" content="${escape(pageTitle)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${escape(photoUrl(photo, 1280))}">
<meta property="og:image:alt" content="${escape(photo.alt)}">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${escape(demo.fontStylesheet)}">
<link rel="stylesheet" href="/demo-sites.css">
</head>
<body class="demo demo--${demo.theme}">
<a class="skip-link" href="#main">Skip to content</a>
<p class="demo-notice">Fictional property demonstration by <a href="/portfolio/#blog-website-design-examples">Apartment Blog Co.</a> · For design review only</p>
<header class="site-header">
  <div class="container header-inner">
    <a class="wordmark" href="${home}">${escape(demo.name)}</a>
    <nav aria-label="Main navigation">
      ${navLink(home, 'Journal')}
      ${navLink(home + '#topics', 'Topics')}
      ${navLink(actionPath(demo), actionLabel, 'button')}
    </nav>
  </div>
</header>
<main id="main">${content}</main>
<footer class="site-footer">
  <div class="container footer-inner">
    <p><strong>${escape(demo.name)}</strong><br>Fictional editorial demo. Rentals, tours and bookings shown here are examples.</p>
    <p><a href="/portfolio/#blog-website-design-examples">Explore all design examples</a><br><a href="/managed-blog-websites/">Managed blog website services</a></p>
  </div>
</footer>
</body>
</html>`;
}

function categoryNav(demo, selected) {
  return `<nav class="topic-nav" aria-label="Journal topics">${Object.entries(demo.topics).map(([key, topic]) =>
    `<a href="${topicPath(demo, key)}"${selected === key ? ' aria-current="page"' : ''}>${escape(topic.title)}</a>`,
  ).join('')}</nav>`;
}

function articleCard(demo, article) {
  const url = articlePath(demo, article);
  return `<article class="journal-card">
  <div class="card-image">${image(demo.photos[article.photo])}</div>
  <div class="card-copy">
    <a class="eyebrow" href="${topicPath(demo, article.topic)}">${escape(demo.topics[article.topic].title)}</a>
    <h3><a href="${url}">${escape(article.title)}</a></h3>
    <p>${escape(article.description)}</p>
  </div>
</article>`;
}

function listArticles(demo, articles) {
  return `<div class="journal-grid">${articles.map((article) => articleCard(demo, article)).join('')}</div>`;
}

function homeContent(demo) {
  const [featured, ...others] = demo.articles;
  const hero = demo.photos.hero;
  return `<div class="container">
  <header class="demo-hero">
    <div class="hero-copy">
      <p class="eyebrow">${escape(demo.journal)}</p>
      <h1>${escape(demo.headline)}</h1>
      <p>${escape(demo.description)}</p>
      <a class="button" href="${articlePath(demo, featured)}">Read the featured story</a>
    </div>
    <figure class="hero-media">${image(hero, {priority: true, wide: true})}${photoCredit(hero)}</figure>
  </header>
  <section class="featured" aria-labelledby="featured-title">
    <div class="featured-media">${image(demo.photos[featured.photo], {wide: true})}</div>
    <div class="featured-copy">
      <p class="eyebrow">Featured story</p>
      <h2 id="featured-title"><a href="${articlePath(demo, featured)}">${escape(featured.title)}</a></h2>
      <p>${escape(featured.description)}</p>
      <a class="text-link" href="${articlePath(demo, featured)}">Read the article <span aria-hidden="true">→</span></a>
    </div>
  </section>
  <section id="topics" class="journal-section" aria-labelledby="journal-title">
    <h2 id="journal-title">Explore the journal</h2>
    ${categoryNav(demo)}
    ${listArticles(demo, others)}
  </section>
</div>`;
}

function articleContent(demo, article) {
  const topic = demo.topics[article.topic];
  const photo = demo.photos[article.photo];
  const others = demo.articles.filter((candidate) => candidate !== article);
  const related = [
    ...others.filter((candidate) => candidate.topic === article.topic),
    ...others.filter((candidate) => candidate.topic !== article.topic),
  ].slice(0, 3);
  const sections = article.sections.map(([heading, ...blocks]) => {
    const body = blocks.map((block) => Array.isArray(block)
      ? `<ul>${block.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`
      : `<p>${escape(block)}</p>`).join('');
    return `<section><h2>${escape(heading)}</h2>${body}</section>`;
  }).join('');
  const faq = article.faq?.length
    ? `<section><h2>Frequently asked questions</h2>${article.faq.map(([question, answer]) =>
      `<h3>${escape(question)}</h3><p>${escape(answer)}</p>`,
    ).join('')}</section>`
    : '';
  const updated = article.updated
    ? ` · Updated <time datetime="${escape(article.updated)}">${new Date(article.updated).toLocaleDateString('en-US', {dateStyle: 'long', timeZone: 'UTC'})}</time>`
    : '';
  return `<div class="container">
  <article class="article">
    <header class="article-head">
      <a class="eyebrow" href="${topicPath(demo, article.topic)}">${escape(topic.title)}</a>
      <h1>${escape(article.title)}</h1>
      <p class="lede">${escape(article.description)}</p>
      <p class="article-byline">By Apartment Blog Co.${updated}</p>
    </header>
    <figure class="article-media">${image(photo, {priority: true, wide: true})}${photoCredit(photo)}</figure>
    <div class="article-body">
      ${sections}
      ${faq}
      <p><a class="button" href="${actionPath(demo)}">${escape(demo.action.label)}</a></p>
    </div>
  </article>
  <section class="journal-section" aria-labelledby="related-title">
    <h2 id="related-title">Related articles</h2>
    ${listArticles(demo, related)}
  </section>
</div>`;
}

function actionContent(demo) {
  const action = demo.action;
  return `<div class="container"><section class="page-intro action-page">
  <a class="eyebrow" href="${demoPath(demo)}">Back to the journal</a>
  <h1>${escape(action.title)}</h1>
  <p class="lede">${escape(action.description)}</p>
  <div class="action-details">
    <h2>${escape(action.listTitle)}</h2>
    <ul>${action.questions.map((question) => `<li>${escape(question)}</li>`).join('')}</ul>
    <p>${escape(action.note)}</p>
  </div>
  <a class="button" href="/managed-blog-websites/">Explore custom blog websites</a>
</section></div>`;
}

function validate(demo) {
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const articleSlugs = new Set();
  if (!slug.test(demo.slug) || !slug.test(demo.action.slug) || !demo.articles.length) {
    throw new Error(`Invalid demonstration configuration for ${demo.name}`);
  }
  for (const topic of Object.keys(demo.topics)) {
    if (!slug.test(topic) || !demo.articles.some((article) => article.topic === topic)) {
      throw new Error(`Invalid journal topic ${topic} for ${demo.name}`);
    }
  }
  for (const article of demo.articles) {
    if (!slug.test(article.slug) || articleSlugs.has(article.slug) || !demo.topics[article.topic] || !demo.photos[article.photo]) {
      throw new Error(`Invalid journal article ${article.slug} for ${demo.name}`);
    }
    articleSlugs.add(article.slug);
  }
}

export function renderDemos(demos, origin) {
  const pages = new Map();
  for (const demo of demos) {
    validate(demo);
    const add = (path, title, description, content, heroPhoto) => {
      if (pages.has(path)) throw new Error(`Duplicate demonstration route ${path}`);
      pages.set(path, layout(demo, {origin, path, title, description, content, heroPhoto}));
    };
    add(demoPath(demo), demo.journal, demo.description, homeContent(demo));
    for (const [key, topic] of Object.entries(demo.topics)) {
      add(topicPath(demo, key), topic.title, topic.description, `<div class="container">
      <header class="page-intro"><a class="eyebrow" href="${demoPath(demo)}">Back to the journal</a>
      <h1>${escape(topic.title)}</h1><p class="lede">${escape(topic.description)}</p>${categoryNav(demo, key)}</header>
      <section class="journal-section" aria-label="Articles in ${escape(topic.title)}">${listArticles(demo, demo.articles.filter((article) => article.topic === key))}</section></div>`);
    }
    for (const article of demo.articles) {
      add(articlePath(demo, article), article.title, article.description, articleContent(demo, article), demo.photos[article.photo]);
    }
    add(actionPath(demo), demo.action.title, demo.action.description, actionContent(demo));
  }
  return pages;
}

export function demoGallery(demos) {
  return `<section id="blog-website-design-examples" class="section">
  <h2>Blog website design examples</h2>
  <p>Explore original sample articles, categories and leasing or booking journeys on three fictional property websites.</p>
  <div class="grid">${demos.map((demo) => `<article class="card">
    <img src="${escape(photoUrl(demo.photos.hero, 480))}" alt="${escape(demo.photos.hero.alt)}" width="480" height="300" style="display:block;width:100%;height:auto;aspect-ratio:8/5;object-fit:cover;border-radius:.5rem" loading="lazy" decoding="async">
    <h3><a href="${demoPath(demo)}">${escape(demo.name)}</a></h3>
    <p>${escape(demo.audience)}</p>
    <a class="textlink" href="${demoPath(demo)}" aria-label="Explore ${escape(demo.name)}">View demonstration ↗</a>
  </article>`).join('')}</div>
</section>`;
}
