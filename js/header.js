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

  // Resolve the partial relative to this script (js/header.js),
  // so it still works if a page ever lives in a subfolder.
  const headerUrl = new URL('../partials/header.html', document.currentScript.src);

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
      initMobileNav();
    })
    .catch((error) => {
      console.error('Could not load the header:', error);
      slot.innerHTML =
        '<p class="include-error">Header failed to load. ' +
        'Open the site through Live Server or another local server, ' +
        'not by double-clicking the HTML file.</p>';
    });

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
