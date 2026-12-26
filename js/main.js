(() => {
  /* ---------- Hero typing effect ---------- */
  const typingText = document.getElementById('typingText');

  if (typingText) {
    const text =
      'Stand out in the Modern World with a Team that is Dedicated to Your Success.';

    let index = 0;
    let deleting = false;

    function typeWriter() {
      if (!deleting) {
        typingText.textContent = text.substring(0, index + 1);
        index++;

        if (index === text.length) {
          deleting = true;
          setTimeout(typeWriter, 2500);
          return;
        }

        setTimeout(typeWriter, 40);
      } else {
        typingText.textContent = text.substring(0, index - 1);
        index--;

        if (index === 0) {
          deleting = false;
          setTimeout(typeWriter, 2000);
          return;
        }

        setTimeout(typeWriter, 55);
      }
    }

    typeWriter();
  }

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  $$('.reveal').forEach((el) => io.observe(el));
  $$('.stagger').forEach((p) =>
    $$(':scope > *', p).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 80}ms`;
      io.observe(el);
    })
  );
  /* ---------- animated counters ---------- */
  const cio = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        cio.unobserve(el);
        const end = parseFloat(el.dataset.count || '0');
        const dec = +(el.dataset.dec || 0);
        const pre = el.dataset.prefix || '';
        const suf = el.dataset.suffix || '';
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / 1400);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + (end * eased).toFixed(dec) + suf;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    { threshold: 0.5 }
  );
  $$('[data-count]').forEach((el) => cio.observe(el));

  /* ---------- work filters ---------- */
  $$('.filter-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      let i = 0;
      $$('.work-card').forEach((card) => {
        const show = f === 'all' || card.dataset.cat === f;
        card.classList.toggle('hidden', !show);
        if (show) {
          card.classList.remove('pop');
          void card.offsetWidth;
          card.style.animationDelay = `${i++ * 70}ms`;
          card.classList.add('pop');
        }
      });
    })
  );

  /* ---------- FAQ accordion ---------- */
  $$('.faq-q').forEach((q) =>
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const open = item.classList.contains('open');
      $$('.faq-item.open').forEach((i) => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    })
  );

  /* ---------- contact form (simulated) ---------- */
  const form = $('#contactForm');
  const success = $('#formSuccess');
  if (form && success)
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.closest('.form-card').hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

  /* ---------- hero orb parallax ---------- */
  const orb = $('#orb');
  if (orb)
    window.addEventListener(
      'mousemove',
      (e) => {
        const x = (e.clientX / innerWidth - 0.5) * 40;
        const y = (e.clientY / innerHeight - 0.5) * 40;
        orb.style.transform = `translate(${x}px, ${y}px)`;
      },
      { passive: true }
    );
})();
(() => {
  function initMouseGlow() {
    document.querySelectorAll('.mouse-glow').forEach((section) => {
      section.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        if (event.target.closest('#site-header, #site-footer')) {
          section.classList.remove('is-glowing');
          return;
        }
        const rect = section.getBoundingClientRect();
        section.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
        section.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
        section.classList.add('is-glowing');
      });

      section.addEventListener('pointerleave', () => {
        section.classList.remove('is-glowing');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMouseGlow);
  } else {
    initMouseGlow();
  }
})();
// Shared page templates
async function loadPart(id, filename) {
  const container = document.getElementById(id);
  if (!container) return;

  const response = await fetch(`./Template/${filename}`);
  if (!response.ok) {
    throw new Error(`بارگذاری ${filename} ناموفق بود: ${response.status}`);
  }

  container.innerHTML = await response.text();
}

Promise.all([loadPart('site-header', 'header.html'), loadPart('site-footer', 'footer.html')])
  .then(() => {
    const header = document.querySelector('#site-header .nav');

if (header) {
  const stickyAfter = 60;

  const updateHeaderPosition = () => {
    header.classList.toggle('is-fixed', window.scrollY >= stickyAfter);
  };

  updateHeaderPosition();
  window.addEventListener('scroll', updateHeaderPosition, { passive: true });
}

    const currentPath = window.location.pathname;
    document.querySelectorAll('#navLinks a').forEach((link) => {
      const linkPath = new URL(link.href).pathname;

      if (linkPath === currentPath) {
        link.classList.add('active');
      }
    });
  })
  .catch(console.error);

// Matrix animated
(() => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  canvas.id = 'matrix-background';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fontSize = 17;
  const streamGap = 31;
  let streams = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;
  let lastFrame = 0;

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

        const opacity = 0.025 + (1 - trail / stream.length) * 0.26
        ;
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

 window.addEventListener('resize', resize, { passive: true });
window.addEventListener('load', resize);
document.addEventListener('visibilitychange', start);
motionPreference.addEventListener?.('change', start);

// وقتی ارتفاع صفحه عوض شد (لود فوتر، عکس‌ها و...) canvas دوباره اندازه شود
let resizeTimer;
new ResizeObserver(() => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resize, 150);
}).observe(document.body);

resize();
start();
})();
const teamViewport = document.querySelector('.team-viewport');
const teamTrack = document.getElementById('teamTrack');

const teamPrev = document.getElementById('teamPrev');
const teamNext = document.getElementById('teamNext');

if (teamViewport && teamTrack && teamPrev && teamNext) {
  function moveCards(direction) {
    const card = teamTrack.querySelector('.team-card');

    if (!card) return;

    const gap = 5;
    const moveAmount = card.offsetWidth + gap;

    teamViewport.scrollBy({
      left: direction * moveAmount,
      behavior: 'smooth',
    });
  }

  teamNext.addEventListener('click', () => {
    moveCards(1);
  });

  teamPrev.addEventListener('click', () => {
    moveCards(-1);
  });
}
