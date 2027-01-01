/*
  Loads the shared header / nav.

  Every page has this placeholder near the top of <body>:

    <div class="header-include"></div>

  This script fetches partials/header.html and swaps the placeholder
  for the real header, then:
    1. highlights the nav link for the page you are on, and
    2. wires up the mobile menu button.

  To change the nav, edit partials/header.html — not this file.

  Note: fetch() cannot read local files, so the site must be opened
  through a local server (for example VS Code Live Server) or hosted.
  Opening a page by double-clicking it (file://) will not load the header.
*/
(() => {
  const slot = document.querySelector('.header-include');
  if (!slot) return;
  const scriptSrc = document.currentScript.src;

  // Resolve the partial relative to this script (js/header.js),
  // so it still works if a page ever lives in a subfolder.
  const headerUrl = new URL('../partials/header.html', scriptSrc);

  fetch(headerUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`partials/header.html returned ${response.status}`);
      }
      return response.text();
    })
    .then((html) => {
      // Replace the placeholder div with the real header, so the
      // sticky header behaves exactly as it did when it was inline.
      const template = document.createElement('template');
      template.innerHTML = html.trim();
      slot.replaceWith(template.content);

      markCurrentPage();
      fixPartialLinks(document.querySelector('.site-header'));
      initMobileNav();
      initSmartNav();
    })
    .catch((error) => {
      console.error('Could not load the header:', error);
      slot.innerHTML =
        '<p class="include-error">Header failed to load. ' +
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

  /* Highlight the nav link for the current page. */
  function markCurrentPage() {
    const page = window.location.pathname.split('/').pop() || 'index.html';

    // Service detail pages highlight the main "Services" link.
    const servicePages = [
      'web-design.html',
      'website-redesign.html',
      'ui-ux-design.html',
      'seo.html',
    ];
    const currentPage = servicePages.includes(page) ? 'services.html' : page;

    document.querySelectorAll('.nav-links a:not(.nav-cta)').forEach((link) => {
      if (link.getAttribute('href') !== currentPage) return;
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    });
  }

  /* Hide on scroll down, show again after only a small scroll up.
     This MUST live here, not in js/main.js: the real <header> only
     exists after the fetch above finishes, so any code in main.js
     that looks for .site-header at page load finds nothing (null).
     That is why the earlier fix did nothing even after retargeting
     it to .site-header. */
  function initSmartNav() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY;
      const navOpen = document.querySelector('#navLinks')?.classList.contains('open');

      if (navOpen || y <= 80) {
        header.classList.remove('header-hidden');
      } else if (y - lastY > 5) {
        // Scrolling down: hide.
        header.classList.add('header-hidden');
      } else if (lastY - y > 5) {
        // Scrolling up, even a little: show again.
        header.classList.remove('header-hidden');
      }
      lastY = y;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true },
    );
  }

  /* Mobile navigation toggle. */
  function initMobileNav() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('#navLinks');
    if (!navToggle || !navLinks) return;

    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });

    navLinks.addEventListener('click', (event) => {
      if (!event.target.closest('a')) return;
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.focus();
    });
  }
})();
