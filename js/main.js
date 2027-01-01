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
  /* ==========================================
     NOVA - Telegram Project Brief
     ========================================== */

  const form = $('#project-form');

  if (form) {
    const status = $('#form-status');

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      // Validate required fields
      if (!form.reportValidity()) return;

      // Get form data
      const data = new FormData(form);

      // Telegram username
      const telegramUsername = (
        form.dataset.telegram || 'aliz_86'
      ).replace(/^@/, '').trim();

      // Collect project information
      const name = String(data.get('name') || '').trim();

      const email = String(data.get('email') || '').trim();

      const business =
        String(data.get('business') || '').trim() ||
        'Not specified';

      const projectType =
        String(data.get('projectType') || '').trim();

      const budget =
        String(data.get('budget') || '').trim() ||
        'Prefer to discuss';

      const timeline =
        String(data.get('timeline') || '').trim() ||
        'Flexible';

      const details =
        String(data.get('details') || '').trim();

      // Prevent empty required fields
      if (!name || !email || !projectType || !details) {
        status.textContent =
          'Please complete all required fields.';

        status.classList.add('show');
        status.focus();

        return;
      }

      // Create formatted Telegram message
      const messageText =
`🚀 NEW PROJECT REQUEST
━━━━━━━━━━━━━━━━━━
✦ NOVA WEB DESIGN TEAM

👤 CLIENT INFORMATION

• Name: ${name}
• Email: ${email}
• Business: ${business}

━━━━━━━━━━━━━━━━━━

💻 PROJECT INFORMATION

• Project Type: ${projectType}
• Budget: ${budget}
• Timeline: ${timeline}

━━━━━━━━━━━━━━━━━━

📝 PROJECT DETAILS

${details}

━━━━━━━━━━━━━━━━━━
🌐 Submitted via Nova Website`;

      // Generate Telegram direct message URL
      const telegramUrl =
        `https://t.me/${telegramUsername}?text=${encodeURIComponent(messageText)}`;

      // Open Telegram
      window.open(telegramUrl, '_blank', 'noopener,noreferrer');

      // Show form status
      status.textContent =
        'Your project brief is ready. Please press Send in Telegram to complete your request.';

      status.classList.add('show');

      status.focus({
        preventScroll: false
      });
    });
  }

  /* ==========================================
     END TELEGRAM PROJECT BRIEF
     ========================================== */

})();

/* Matrix rain background — preserved from the original Nova site. */
(() => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  canvas.id = 'matrix-background';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fontSize = 17;
  const streamGap = 22;
  let streams = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;
  let lastFrame = 0;
  let blockers = [];

  /* Rain enters glassy boxes (.panel, .cta-band, .trust-strip) and
     only disappears around the text and controls inside them, so
     blockers are text-bearing elements, never whole boxes. */
  function collectBlockers() {
    const selector =
      'h1, h2, h3, h4, h5, h6, p, li, a, button, img, label, input, ' +
      'select, textarea, strong, .eyebrow, .kicker, .card-icon, ' +
      '.step-num, .team-role, .trust-item';
    blockers = [...document.querySelectorAll(selector)]
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left + window.scrollX - 24,
          right: r.right + window.scrollX + 24,
          top: r.top + window.scrollY - 24,
          bottom: r.bottom + window.scrollY + 24,
        };
      })
      .filter((r) => r.right > r.left && r.bottom > r.top);
  }

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    canvas.style.height = '0px';
    height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    canvas.width = Math.ceil(width * pixelRatio);
    canvas.height = Math.ceil(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    collectBlockers();

    const streamCount = Math.ceil(width / streamGap);
    streams = Array.from({ length: streamCount }, (_, index) => ({
      x: index * streamGap + fontSize / 2,
      y: Math.random() * height,
      speed: 0.28 + Math.random() * 0.5,
      length: 5 + Math.floor(Math.random() * 11),
    }));

    if (motionPreference.matches) draw(0, false);
  }

  function draw(timestamp, animate) {
    context.clearRect(0, 0, width, height);
    context.font = `${fontSize}px ui-monospace, SFMono-Regular, Consolas, monospace`;
    context.textAlign = 'center';

    streams.forEach((stream) => {
      for (let trail = 0; trail < stream.length; trail += 1) {
        const y = stream.y - trail * fontSize;
        if (y < -fontSize || y > height) continue;
        const blocked = blockers.some(
          (r) => stream.x > r.left && stream.x < r.right && y > r.top && y < r.bottom,
        );
        if (blocked) continue;
        const opacity = 0.025 + (1 - trail / stream.length) * 0.26;
        context.fillStyle = `rgba(231, 220, 200, ${opacity})`;
        context.fillText(Math.random() < 0.5 ? '0' : '1', stream.x, y);
      }

      if (animate) {
        stream.y += stream.speed;
        if (stream.y - stream.length * fontSize > height) {
          stream.y = -Math.random() * height * 0.25;
          stream.speed = 0.28 + Math.random() * 0.5;
          stream.length = 5 + Math.floor(Math.random() * 11);
        }
      }
    });

    if (animate) {
      lastFrame = timestamp;
      animationFrame = window.requestAnimationFrame(tick);
    }
  }

  function tick(timestamp) {
    if (timestamp - lastFrame < 40) {
      animationFrame = window.requestAnimationFrame(tick);
      return;
    }
    draw(timestamp, true);
  }

  function stop() {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  function start() {
    stop();
    if (motionPreference.matches || document.hidden) {
      draw(0, false);
      return;
    }
    lastFrame = 0;
    animationFrame = window.requestAnimationFrame(tick);
  }

  let resizeTimer;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    },
    { passive: true },
  );
  window.addEventListener('load', resize);
  document.addEventListener('visibilitychange', start);
  motionPreference.addEventListener?.('change', start);

  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }).observe(document.body);

  resize();
  start();
})();
/* Team card typewriter — desktop hover only */
// if (window.matchMedia('(min-width: 901px) and (hover: hover)').matches) {
//   document.querySelectorAll('.team-card').forEach((card) => {
//     const p = card.querySelector('.team-info p');
//     if (!p) return;
//     const fullText = p.textContent.trim();
//     let timer;
//     card.addEventListener('mouseenter', () => {
//       clearInterval(timer);
//       p.textContent = '';
//       let i = 0;
//       timer = setInterval(() => {
//         p.textContent = fullText.slice(0, ++i);
//         if (i >= fullText.length) clearInterval(timer);
//       }, 18);
//     });
//     card.addEventListener('mouseleave', () => {
//       clearInterval(timer);
//       p.textContent = fullText;
//     });
//   });
// }

