# Nova Website — rebuilt sample

This is a complete static rebuild of the Nova website from `5.rar`.

## Preserved exactly as requested

- The four team statue photos in `FG/` were copied without modification.
- The original colour palette was preserved: deep green `#375d4b`, cream `#f2e8d5`, sage `#9eb99a` and terracotta `#cd7349`.
- The Matrix-rain background effect was preserved.

## What was rebuilt

- Honest positioning as a four-person web design team with no invented portfolio.
- Homepage, services overview, four dedicated service pages, work/sample page, about/team page, contact/project-brief page, privacy, terms and 404 page.
- Semantic HTML, one H1 per page, unique titles and meta descriptions.
- Canonical, Open Graph, Twitter Card, Organization/WebSite/Service/FAQ/Breadcrumb schema.
- `sitemap.xml` and `robots.txt`.
- Responsive navigation, grids, cards, team layout, forms and footer.
- Accessible focus states, skip link, labelled form fields, FAQ aria states and reduced-motion support.
- No dead service anchors and no placeholder social links.

## Header and footer (shared partials)

The header/nav and footer live in one place each, instead of being
copied into every page:

- `partials/header.html` — skip link, logo, nav links and mobile menu button.
- `partials/footer.html` — footer columns, legal links and copyright line.

Every page contains only two placeholder divs:

```html
<!-- near the top of <body> -->
<div class="header-include"></div>

<!-- near the end of <body> -->
<div class="footer-include"></div>
```

`js/header.js` loads `partials/header.html` into `.header-include`,
highlights the current page's nav link and wires up the mobile menu.
`js/footer.js` loads `partials/footer.html` into `.footer-include`
and fills in the current year. Edit a partial once and every page
updates.

**Important:** because the partials are loaded with `fetch()`, the
site must be opened through a local server (VS Code Live Server,
`python3 -m http.server`, etc.) or hosted online. Opening a page by
double-clicking it (`file://`) will show a "failed to load" message
instead of the header and footer.

## Code formatting

HTML, CSS and JS are formatted with Prettier (`.prettierrc.json`:
100-character lines, 2-space indent). With the Prettier extension
installed in VS Code, "Format Document" keeps new code in the same
tidy style.

## Before publishing

1. Replace `https://www.novadigital.example` in all HTML files, `sitemap.xml` and `robots.txt` with the real domain.
2. In `contact.html`, replace `data-contact-email=""` with the real Nova email, or connect the form to a form backend/CRM.
3. Review the privacy and terms starter copy with qualified legal help for your country and business.
4. Add real social/profile links only when the accounts exist.
5. Submit the sitemap in Google Search Console and Bing Webmaster Tools.
6. Add privacy-respecting analytics and conversion tracking for project-brief submissions.
7. Test the deployed site for HTTPS, Core Web Vitals, broken links and form delivery.
8. Replace the “first sample” positioning with documented case studies as real client work is completed.

## Local preview

Use VS Code Live Server, or run a local static server from this folder, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
