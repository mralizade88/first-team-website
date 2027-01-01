/*
  Loads the shared footer.

  Every page has this placeholder near the end of <body>:

    <div class="footer-include"></div>

  This script fetches partials/footer.html and swaps the placeholder
  for the real footer, then fills in the current year.

  To change the footer, edit partials/footer.html — not this file.

  Note: fetch() cannot read local files, so the site must be opened
  through a local server (for example VS Code Live Server) or hosted.
  Opening a page by double-clicking it (file://) will not load the footer.
*/
(() => {
  const slot = document.querySelector('.footer-include');
  if (!slot) return;
  const scriptSrc = document.currentScript.src;

  // Resolve the partial relative to this script (js/footer.js),
  // so it still works if a page ever lives in a subfolder.
  const footerUrl = new URL('../partials/footer.html', scriptSrc);

  fetch(footerUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`partials/footer.html returned ${response.status}`);
      }
      return response.text();
    })
    .then((html) => {
      const template = document.createElement('template');
      template.innerHTML = html.trim();
      slot.replaceWith(template.content);

      document.querySelectorAll('.year').forEach((item) => {
        item.textContent = String(new Date().getFullYear());
      });

      fixPartialLinks(document.querySelector('.footer'));
    })
    .catch((error) => {
      console.error('Could not load the footer:', error);
      slot.innerHTML =
        '<p class="include-error">Footer failed to load. ' +
        'Open the site through Live Server or another local server, ' +
        'not by double-clicking the HTML file.</p>';
    });

  /* Partial links are written as if from the site root, but side pages
     live one folder down (SIDE PAGES/), where plain relative links
     would resolve inside that folder. Rewrite them against the site
     root (derived from this script's own URL, so subpath hosting and
     Live Server both work). Side pages get their folder prefix. */
  function fixPartialLinks(scope) {
    if (!scope) return;
    const rootUrl = new URL('../', scriptSrc);
    const sidePages = [
      'web-design.html',
      'website-redesign.html',
      'ui-ux-design.html',
      'seo.html',
      'privacy.html',
      'terms.html',
      '404.html',
    ];
    scope.querySelectorAll('a[href], img[src]').forEach((el) => {
      const attr = el.hasAttribute('href') ? 'href' : 'src';
      const value = el.getAttribute(attr);
      if (!value || value.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(value)) return;
      const clean = value.split(/[?#]/)[0];
      const path = sidePages.includes(clean) ? `SIDE%20PAGES/${value}` : value;
      el.setAttribute(attr, new URL(path, rootUrl).href);
    });
  }

})();
