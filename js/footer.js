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

  // Resolve the partial relative to this script (js/footer.js),
  // so it still works if a page ever lives in a subfolder.
  const footerUrl = new URL('../partials/footer.html', document.currentScript.src);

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
    })
    .catch((error) => {
      console.error('Could not load the footer:', error);
      slot.innerHTML =
        '<p class="include-error">Footer failed to load. ' +
        'Open the site through Live Server or another local server, ' +
        'not by double-clicking the HTML file.</p>';
    });
})();
