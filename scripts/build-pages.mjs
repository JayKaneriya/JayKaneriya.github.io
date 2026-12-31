// Builds every page: node scripts/build-pages.mjs
// Edit content in scripts/site/pages, scripts/site/case-studies and scripts/site/partials,
// and the shared head/nav/footer in scripts/site/layout.mjs. Never edit the generated HTML.
//
// Each source file starts with <!--json {...} --> metadata. Inside a file:
//   {{root}}        path back to the site root
//   {{icon:name}}   inline icon
//   {{crumbs}}      breadcrumb trail
//   {{> name}}      partial
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, icon, crumbs } from './site/layout.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'scripts/site');

function parse(file) {
  const src = readFileSync(file, 'utf8');
  const m = src.match(/^<!--json\s*([\s\S]*?)-->/);
  if (!m) throw new Error(`Missing metadata in ${file}`);
  return { meta: JSON.parse(m[1]), body: src.slice(m[0].length) };
}

function render(src, meta, rel) {
  const out = src
    .replace(/\{\{> ([\w-]+)\}\}/g, (_, n) => readFileSync(join(site, 'partials', `${n}.html`), 'utf8').trim())
    .replace(/\{\{icon:(\w+)\}\}/g, (_, n) => icon(n))
    .replace(/\{\{crumbs\}\}/g, () => crumbs(meta, rel))
    .replace(/\{\{root\}\}/g, rel);
  const left = out.match(/\{\{[^}]*\}\}/);
  if (left) throw new Error(`Unresolved ${left[0]} in ${meta.path}`);
  return out;
}

const slug = (s) => s.toLowerCase().replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function caseStudy(meta, body) {
  const toc = [...body.matchAll(/<section id="([\w-]+)">\s*<h2>(.*?)<\/h2>/g)];
  return `<header class="page-hero case-hero" data-sky="night">
  <div class="wrap">
    {{crumbs}}
    <div class="case-head">
      <div>
        <h1>${meta.name}</h1>
        <p class="lead">${meta.summary}</p>
        <dl class="facts">${meta.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${meta.links ? `<p class="links">${meta.links.map(([l, h]) => `<a class="link" href="${h}" target="_blank" rel="noopener">${l} {{icon:external}}</a>`).join('')}</p>` : ''}
      </div>
      <img class="art" src="{{root}}assets/art/${meta.art}.webp" alt="${meta.artAlt}" width="1200" height="900">
    </div>
  </div>
  <i class="sunrise" aria-hidden="true"></i>
</header>
<div class="wrap case-body" data-sky="day">
  <nav class="toc" aria-label="On this page"><ol>${toc.map(([, id, t]) => `<li><a href="#${slug(id)}">${t}</a></li>`).join('')}</ol></nav>
  <article class="prose">
${body.trim()}
    <p class="next"><a class="btn btn-ink" href="${meta.next[1]}">Next: ${meta.next[0]} {{icon:arrow}}</a></p>
  </article>
</div>`;
}

for (const dir of ['pages', 'case-studies']) {
  for (const f of readdirSync(join(site, dir)).filter((n) => n.endsWith('.html'))) {
    const { meta, body } = parse(join(site, dir, f));
    meta.path = dir === 'pages' ? f : `case-studies/${f}`;
    // 404 is served from any URL depth, so its paths must be absolute.
    const rel = f === '404.html' ? '/' : dir === 'pages' ? '' : '../';
    if (meta.jsonLdFrom) meta.jsonLd = JSON.parse(readFileSync(join(site, meta.jsonLdFrom), 'utf8')).map((o) => JSON.stringify(o));
    const html = render(dir === 'pages' ? body : caseStudy(meta, body), meta, rel);
    writeFileSync(join(root, meta.path), page(meta, html, rel));
    console.log('Wrote', meta.path);
  }
}
