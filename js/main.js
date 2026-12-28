(() => {
  document.documentElement.classList.add('js');

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  /* Mobile navigation lives in js/header.js, next to the code
     that loads partials/header.html into .header-include. */

  /* Reveal on scroll, with a no-JS-safe CSS fallback. */
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in'));
  }

  /* Accessible FAQ accordion */
  $$('.faq-item').forEach((item, index) => {
    const button = $('.faq-q', item);
    const answer = $('.faq-a', item);
    if (!button || !answer) return;
    const answerId = answer.id || `faq-answer-${index + 1}`;
    answer.id = answerId;
    button.setAttribute('aria-controls', answerId);
    button.setAttribute('aria-expanded', String(item.classList.contains('open')));
    button.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      $$('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
        $('.faq-q', openItem)?.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('open', willOpen);
      button.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* Subtle hero parallax */
  const orb = $('#orb');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (orb && !reducedMotion.matches) {
    window.addEventListener(
      'mousemove',
      (event) => {
        const x = (event.clientX / window.innerWidth - 0.5) * 40;
        const y = (event.clientY / window.innerHeight - 0.5) * 40;
        orb.style.transform = `translate(${x}px, ${y}px)`;
      },
      { passive: true },
    );
  }

  /* Mouse glow */
  const glow = $('.mouse-glow');
  if (glow && !reducedMotion.matches) {
    glow.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        glow.style.setProperty('--glow-x', `${event.clientX}px`);
        glow.style.setProperty('--glow-y', `${event.clientY}px`);
        glow.classList.add('is-glowing');
      },
      { passive: true },
    );
    glow.addEventListener('pointerleave', () => glow.classList.remove('is-glowing'));
  }

  /* Project brief form.
     Set data-contact-email on the form in contact.html to open the visitor's
     email app with the brief prefilled. Until then, the form creates a clean,
     copyable brief instead of pretending that a message was sent. */
  const form = $('#project-form');
  if (form) {
    const status = $('#form-status');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const lines = [
        'New Nova website project brief',
        '',
        `Name: ${data.get('name') || ''}`,
        `Email: ${data.get('email') || ''}`,
        `Business: ${data.get('business') || ''}`,
        `Project type: ${data.get('projectType') || ''}`,
        `Budget: ${data.get('budget') || ''}`,
        `Timeline: ${data.get('timeline') || ''}`,
        '',
        'Project details:',
        String(data.get('details') || ''),
      ];
      const brief = lines.join('\n');
      const contactEmail = form.dataset.contactEmail?.trim();
      if (contactEmail) {
        const subject = encodeURIComponent('New website project for Nova');
        const body = encodeURIComponent(brief);
        window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
        status.textContent = 'Your email app should now open with the project brief ready to send.';
      } else {
        status.innerHTML =
          '<strong>Your brief is ready.</strong><br>' +
          'Copy it below and send it through your preferred channel. ' +
          'Site owner: add the real contact email in contact.html before launch.' +
          '<br><br>' +
          '<textarea readonly rows="10" aria-label="Generated project brief"></textarea>';
        const output = $('textarea', status);
        output.value = brief;
        output.select();
      }
      status.classList.add('show');
      status.focus({ preventScroll: false });
    });
  }

  /* The footer year lives in js/footer.js, next to the code
     that loads partials/footer.html into .footer-include. */
})();

/* Stacked sticky panels + dot navigation + hide-on-scroll header,
   modelled on jacobandco.com. Runs on every page via main.js.

   Panels are sticky and stack over each other (no scroll-snap in the
   model). The active dot is derived from the scroll position alone,
   never from IntersectionObserver: stuck panels all overlap the
   viewport at once, so an observer reports several of them and the
   selection jumps between sections. A gentle settle after scrolling
   stops lands exactly on the nearest section start when the reader
   stopped mid-transition; inside a taller-than-viewport section no
   settle happens, so reading is never pulled back. */
(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const panels = [...main.querySelectorAll(':scope > section:not(.trust-strip)')];
  if (!panels.length) return;
  panels.forEach((panel, i) => {
    panel.classList.add('stack-panel');
    panel.style.zIndex = i + 1;
    if (!panel.id) panel.id = `section-${i + 1}`;
  });


  /* Matrix 0/1 background, restored inside every panel (and the
     trust strip / footer): absolute within the panel, so it
     scrolls with the page, sits over the opaque panel background
     and under the content. One rAF loop draws only layers that
     intersect the viewport, throttled, DPR capped at 1. */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const matrixHosts = [...panels,
    ...main.querySelectorAll(':scope > section.trust-strip'),
    ...document.querySelectorAll('.footer-include')];
  const layers = matrixHosts.map((host) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'matrix-layer';
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    return { host, canvas, ctx: canvas.getContext('2d'), streams: [], w: 0, h: 0 };
  }).filter((l) => l.ctx);
  const FONT = 17, GAP = 31;
  const sizeLayers = () => layers.forEach((l) => {
    l.w = l.host.clientWidth; l.h = l.host.clientHeight;
    l.canvas.width = l.w; l.canvas.height = l.h;
    l.streams = Array.from({ length: Math.ceil(l.w / GAP) }, (_, i) => ({
      x: i * GAP + FONT / 2, y: Math.random() * l.h,
      speed: 0.28 + Math.random() * 0.5, len: 5 + Math.floor(Math.random() * 11),
    }));
  });
  const drawLayer = (l, animate) => {
    const { ctx } = l;
    ctx.clearRect(0, 0, l.w, l.h);
    ctx.font = `${FONT}px ui-monospace, SFMono-Regular, Consolas, monospace`;
    ctx.textAlign = 'center';
    l.streams.forEach((st) => {
      for (let trail = 0; trail < st.len; trail += 1) {
        const y = st.y - trail * FONT;
        if (y < -FONT || y > l.h) continue;
        ctx.fillStyle = `rgba(231, 220, 200, ${0.03 + (1 - trail / st.len) * 0.27})`;
        ctx.fillText(Math.random() < 0.5 ? '0' : '1', st.x, y);
      }
      if (animate) {
        st.y += st.speed;
        if (st.y - st.len * FONT > l.h) { st.y = -Math.random() * l.h * 0.25; }
      }
    });
  };
  let lastDraw = 0;
  const matrixTick = (ts) => {
    if (ts - lastDraw >= 50) {
      lastDraw = ts;
      layers.forEach((l) => {
        const r = l.host.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) drawLayer(l, true);
      });
    }
    if (!document.hidden && !reducedMotion.matches) requestAnimationFrame(matrixTick);
  };
  const startMatrix = () => {
    sizeLayers();
    if (reducedMotion.matches || document.hidden) layers.forEach((l) => drawLayer(l, false));
    else requestAnimationFrame(matrixTick);
  };
  document.addEventListener('visibilitychange', startMatrix);
  reducedMotion.addEventListener?.('change', startMatrix);
  window.addEventListener('load', startMatrix);
  startMatrix();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Panels taller than the viewport stick by their bottom edge,
     so no content is ever cut off. */
  const fit = () => panels.forEach((panel) => {
    const top = Math.min(0, window.innerHeight - panel.offsetHeight);
    panel.style.setProperty('--panel-top', `${top}px`);
  });

  /* Flow position of each panel start: main's document top plus the
     heights of every sibling before it. Sticky rects move once a
     panel sticks, so they cannot be used for this. */
  const points = () => {
    let mainTop = 0;
    for (let el = main; el; el = el.offsetParent) mainTop += el.offsetTop;
    const starts = new Map();
    let y = mainTop;
    [...main.children].forEach((child) => {
      if (panels.includes(child)) starts.set(child, y);
      y += child.offsetHeight;
    });
    return panels.map((panel) => starts.get(panel));
  };

  /* Dot navigation: one dot per section, click scrolls to it. */
  const nav = document.createElement('nav');
  nav.className = 'dot-nav';
  nav.setAttribute('aria-label', 'Page sections');
  let programmaticUntil = 0;
  const dots = panels.map((panel, i) => {
    const dot = document.createElement('button');
    const label = panel.querySelector('h1, h2')?.textContent.trim();
    dot.setAttribute('aria-label', label || panel.id);
    dot.title = label || '';
    dot.addEventListener('click', () => {
      programmaticUntil = Date.now() + 1600;
      setActive(i);
      window.scrollTo({ top: points()[i], behavior: reduced.matches ? 'auto' : 'smooth' });
    });
    nav.append(dot);
    return dot;
  });
  document.body.append(nav);

  function setActive(index) {
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  }

  /* Deterministic, symmetric in both directions: the active section
     is the last one whose start has passed the viewport centre,
     i.e. the panel covering more than half the screen. */
  const syncActive = () => {
    const centre = window.scrollY + window.innerHeight / 2;
    const starts = points();
    let index = 0;
    starts.forEach((start, i) => { if (centre >= start) index = i; });
    setActive(index);
  };

  /* Gentle settle: when scrolling stops mid-transition (within half
     of a viewport of a section start), glide exactly onto that
     section. Farther inside a tall section, leave the reader be. */
  let settleTimer = 0;
  const settle = () => {
    if (reduced.matches || Date.now() < programmaticUntil) return;
    const y = window.scrollY;
    const starts = points();
    let nearest = starts[0];
    starts.forEach((start) => {
      if (Math.abs(start - y) < Math.abs(nearest - y)) nearest = start;
    });
    const distance = Math.abs(nearest - y);
    if (distance > 4 && distance < window.innerHeight * 0.5) {
      programmaticUntil = Date.now() + 900;
      window.scrollTo({ top: nearest, behavior: 'smooth' });
    }
  };

  const header = document.querySelector('.header-include');
  let lastY = window.scrollY;
  let ticking = false;
  window.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 140);
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      syncActive();
      if (header && Math.abs(y - lastY) > 6) {
        header.classList.toggle('header-hidden', y > lastY && y > 140);
        lastY = y;
      }
      ticking = false;
    });
  }, { passive: true });

  fit();
  syncActive();
  let fitTimer;
  window.addEventListener('resize', () => {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(() => { fit(); syncActive(); sizeLayers(); }, 120);
  }, { passive: true });
  window.addEventListener('load', () => { fit(); syncActive(); });
  document.fonts?.ready.then(() => { fit(); syncActive(); });
})();
