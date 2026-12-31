# Jay Kaneriya — Portfolio

Portfolio of a senior full-stack developer. Client projects run through LogBold (`services.html`).

**Live:** https://jaykaneriya.github.io

## Editing the site

Pages are generated. Edit the sources, then run `node scripts/build-pages.mjs`.

- `scripts/site/pages/`: page content
- `scripts/site/case-studies/`: case study content
- `scripts/site/partials/`, `scripts/site/layout.mjs`: shared sections, head, nav, footer
- `scripts/art/cards.html`: source for `assets/art/` and `og-image.jpg`
- `scripts/art/screens.html`: source for `assets/screens/` (case study screens)
- `cv.html`, `cv-ai.html`, `cv-doc.html`: edited directly

Then run `node scripts/check-links.mjs` and `node scripts/generate-sitemap.mjs`.

`scripts/update-case-studies.mjs` belongs to the old layout. Do not run it.

## Design system

Tokens live at the top of `assets/css/site.css`.

- Colour: 60% sky (night `#0b1730` or morning `#edf2f7`), 30% the opposite tone, 10% sun `#ffb224`
- Spacing: multiples of 8
- Type: Mona Sans, self-hosted
- Motion: Three.js hero (`assets/js/hero3d.js`), GSAP ScrollTrigger sunrise (`assets/js/site.js`). Both are off for reduced motion.

## Also included

- Contact form (FormSubmit) + hire CTAs
- Engagement options (full-time / retainer / project priced by module)
- User CV + ATS/AI CV (`cv.html`, `cv-ai.html`, `cv-ai.md`)

## Contact

- Email: jay.kaneriya8@gmail.com
- LinkedIn: https://www.linkedin.com/in/jaykaneriya/
- GitHub: https://github.com/JayKaneriya
