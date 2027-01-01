// Shared page shell: head, icons, nav, footer.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://jay.logbold.com';
const SITE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const assetVer = (rel) => createHash('sha256').update(readFileSync(join(SITE_ROOT, rel))).digest('hex').slice(0, 8);

const stroke = {
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7L22 7"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  check: '<path d="M4 12.5 10 18 20 6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  web: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20"/>',
  mobile: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  cart: '<path d="M2 3h3l3 12h10l3-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
  flow: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M6.5 10v4a3.5 3.5 0 0 0 3.5 3.5h4"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 14.5 4l2.5-2.5M21 20v-5.5h-5.5"/>',
};
export const icon = (name) => {
  if (!stroke[name]) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true">${stroke[name]}</svg>`;
};

const NAV = [
  ['projects', 'Projects'],
  ['services', 'LogBold'],
  ['skills', 'Skills'],
  ['about', 'About'],
  ['cv', 'CV'],
];

const cleanPath = (p) => (p === 'index.html' ? '' : p.replace(/\.html$/, ''));

const breadcrumbLd = (crumbs) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', ''], ...crumbs].map(([name, path], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: `${ORIGIN}/${path}`,
    })),
  });

function head(meta, root) {
  const url = `${ORIGIN}/${cleanPath(meta.path)}`;
  const ld = [...(meta.jsonLd || []), ...(meta.crumbs ? [breadcrumbLd(meta.crumbs)] : [])];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<meta name="author" content="Jay Kaneriya">
<meta name="robots" content="${meta.noindex ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'}">
<meta name="theme-color" content="#0b1730">
${meta.noindex ? '' : `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Jay Kaneriya">
<meta property="og:title" content="${meta.title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:image" content="${ORIGIN}/og-image.jpg">
<meta property="og:image:alt" content="Jay Kaneriya, full-stack developer: I build digital things that work">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${meta.title}">
<meta name="twitter:description" content="${meta.description}">
<meta name="twitter:image" content="${ORIGIN}/og-image.jpg">
`}<link rel="manifest" href="${root}site.webmanifest">
<link rel="icon" type="image/svg+xml" href="${root}logo.svg">
<link rel="icon" type="image/png" sizes="32x32" href="${root}favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="${root}apple-touch-icon.png">
<link rel="preload" href="${root}assets/fonts/mona-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/site.css?v=${assetVer('assets/css/site.css')}">
${ld.map((j) => `<script type="application/ld+json">\n${j}\n</script>`).join('\n')}
</head>`;
}

const nav = (meta, root) => {
  const slug = cleanPath(meta.path);
  const current = slug.startsWith('case-studies/') ? 'projects' : slug;
  return `<header class="nav" id="nav">
  <div class="wrap nav-inner">
    <a class="brand" href="${root || './'}"${current === '' ? ' aria-current="page"' : ''}>
      <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7"/><path d="M12 9v10a3.5 3.5 0 0 1-7 0M18 9v14M27 9l-9 8M20.5 15l6.5 8"/></svg>
      Jay Kaneriya
    </a>
    <button class="menu-toggle" id="menuToggle" aria-expanded="false" aria-controls="navLinks"><span class="menu-word">Menu</span><i aria-hidden="true"></i></button>
    <nav class="nav-links" id="navLinks" aria-label="Primary">
      ${NAV.map(([h, l]) => `<a href="${root}${h}"${h === current ? ' aria-current="page"' : ''}>${l}</a>`).join('\n      ')}
      <a class="btn btn-sun btn-small" href="${root}contact"${current === 'contact' ? ' aria-current="page"' : ''}>Contact</a>
    </nav>
  </div>
</header>`;
};

function footer(meta, root) {
  const cta = meta.cta;
  return `<footer class="site-footer" data-sky="night">
  <div class="wrap">
    ${cta ? `<section class="cta">
      <h2>${cta.title}</h2>
      <p class="lead">${cta.text}</p>
      <div class="actions">
        <a class="btn btn-sun" href="${root}${cta.primary[1]}">${cta.primary[0]} ${icon('arrow')}</a>
        <a class="btn btn-line" href="${root}${cta.secondary[1]}">${cta.secondary[0]}</a>
      </div>
    </section>` : ''}
    <div class="footer-top">
      <div>
        <p class="footer-brand">Jay Kaneriya</p>
        <p>Full-stack developer in Rajkot, India.<br>Client projects run through my company, <a href="${root}services">LogBold</a>.</p>
        <button class="copy" type="button" data-copy="jay.kaneriya8@gmail.com">jay.kaneriya8@gmail.com ${icon('copy')}${icon('check')}</button>
      </div>
      <nav aria-labelledby="footerPages">
        <p class="footer-label" id="footerPages">Pages</p>
        ${NAV.map(([h, l]) => `<a href="${root}${h}">${l}</a>`).join('')}<a href="${root}contact">Contact</a>
      </nav>
      <nav aria-labelledby="footerConnect">
        <p class="footer-label" id="footerConnect">Connect</p>
        <a href="https://www.linkedin.com/in/jaykaneriya/" target="_blank" rel="noopener">LinkedIn</a>
        <a href="https://github.com/JayKaneriya" target="_blank" rel="noopener">GitHub</a>
        <a href="https://wa.me/918530078687" target="_blank" rel="noopener">WhatsApp</a>
      </nav>
    </div>
    <div class="footer-bottom">
      <p>© <span id="footerYear">2026</span> Jay Kaneriya</p>
      <button class="to-top" id="toTop" type="button">Back to top ${icon('up')}</button>
    </div>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

export function page(meta, body, root) {
  return `${head(meta, root)}
<body${meta.bodyClass ? ` class="${meta.bodyClass}"` : ''}>
<a class="skip-link" href="#main">Skip to content</a>
${nav(meta, root)}
<main id="main">
${body.trim()}
</main>
${footer(meta, root)}
<script src="${root}assets/vendor/gsap.min.js" defer></script>
<script src="${root}assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="${root}assets/js/site.js?v=${assetVer('assets/js/site.js')}" defer></script>
${meta.scripts ? meta.scripts.map((s) => `<script type="module" src="${root}${s}"></script>`).join('\n') + '\n' : ''}</body>
</html>
`;
}
