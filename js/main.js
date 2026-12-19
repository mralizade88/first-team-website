
(() => { 
  /* ---------- Hero typing effect ---------- */
const typingText = document.getElementById('typingText');

if (typingText) {
  const text = "We design and develop modern, visually engaging websites that combine creativity, functionality, and seamless user experiences to help brands stand out in the digital world";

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

  /* ---------- footer year ---------- */
  $$('.year').forEach(el => (el.textContent = new Date().getFullYear()));

  
  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(
    es => es.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  $$('.reveal').forEach(el => io.observe(el));
  $$('.stagger').forEach(p =>
    $$(':scope > *', p).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 80}ms`;
      io.observe(el);
    })
  );
  /* ---------- animated counters ---------- */
  const cio = new IntersectionObserver(
    es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      cio.unobserve(el);
      const end = parseFloat(el.dataset.count || '0');
      const dec = +(el.dataset.dec || 0);
      const pre = el.dataset.prefix || '';
      const suf = el.dataset.suffix || '';
      const t0 = performance.now();
      const tick = t => {
        const p = Math.min(1, (t - t0) / 1400);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + (end * eased).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
    { threshold: 0.5 }
  );
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- work filters ---------- */
  $$('.filter-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      let i = 0;
      $$('.work-card').forEach(card => {
        const show = f === 'all' || card.dataset.cat === f;
        card.classList.toggle('hidden', !show);
        if (show) {
          card.classList.remove('pop');
          void card.offsetWidth;
          card.style.animationDelay = `${(i++) * 70}ms`;
          card.classList.add('pop');
        }
      });
    })
  );

  /* ---------- FAQ accordion ---------- */
  $$('.faq-q').forEach(q =>
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const open = item.classList.contains('open');
      $$('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    })
  );

  /* ---------- contact form (simulated) ---------- */
  const form = $('#contactForm');
  const success = $('#formSuccess');
  if (form && success)
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.closest('.form-card').hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

  /* ---------- newsletter (simulated) ---------- */
  $$('.newsletter').forEach(nl =>
    nl.addEventListener('submit', e => {
      e.preventDefault();
      nl.outerHTML = '<p style="color:var(--cyan);font-size:.9rem">You\u2019re in \u2014 watch your inbox.</p>';
    })
  );

  /* ---------- hero orb parallax ---------- */
  const orb = $('#orb');
  if (orb)
    window.addEventListener(
      'mousemove',
      e => {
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
// header js
async function loadPart(id, filename) {
  const container = document.getElementById(id);
  if (!container) return;

  const response = await fetch(`./Template/${filename}`);
  if (!response.ok) {
    throw new Error(`بارگذاری ${filename} ناموفق بود: ${response.status}`);
  }

  container.innerHTML = await response.text();
}


Promise.all([
  loadPart('site-header', 'header.html'),loadPart('site-header', 'header.html').then(() => {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const links = document.getElementById('navLinks');
  if (!nav || !burger || !links) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  burger.setAttribute('aria-controls', 'navLinks');

  function setMenuOpen(open) {
    links.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  }

  setMenuOpen(false);

  burger.addEventListener('click', () => {
    setMenuOpen(!links.classList.contains('open'));
  });

  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      setMenuOpen(false);
      burger.focus();
    }
  });

  window.matchMedia('(max-width: 860px)').addEventListener('change', () => {
    setMenuOpen(false);
  });
}),
  loadPart('site-footer', 'footer.html')
]).then(() => {

  // تشخیص صفحه فعال در Navigation
  document.querySelectorAll('#navLinks a').forEach(link => {
    const linkPath = new URL(link.href).pathname;
    const currentPath = window.location.pathname;

    if (linkPath === currentPath) {
      link.classList.add('active');
    }
  });

}).catch(console.error);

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
   height = Math.max(
  document.documentElement.scrollHeight,
  document.body.scrollHeight);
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
      length: 5 + Math.floor(Math.random() * 11)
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
        if (y < -fontSize || y > height + fontSize) continue;

        const opacity = 0.025 + (1 - trail / stream.length) * 0.52;
        context.fillStyle = `rgba(173, 205, 164, ${opacity})`;
        context.fillText(Math.random() < 0.5 ? '0' : '1', stream.x, y);
      }

      if (animate) {
        stream.y += stream.speed;
        if (stream.y - stream.length * fontSize > height && Math.random() > 0.975) {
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
  document.addEventListener('visibilitychange', start);
  motionPreference.addEventListener?.('change', start);
  resize();
  start();
})();
const teamViewport = document.querySelector(".team-viewport");
const teamTrack = document.getElementById("teamTrack");

const teamPrev = document.getElementById("teamPrev");
const teamNext = document.getElementById("teamNext");

if (teamViewport && teamTrack && teamPrev && teamNext) {

  function moveCards(direction) {
    const card = teamTrack.querySelector(".team-card");

    if (!card) return;

    const gap = 20;
    const moveAmount = card.offsetWidth + gap;

    teamViewport.scrollBy({
      left: direction * moveAmount,
      behavior: "smooth"
    });
  }

  teamNext.addEventListener("click", () => {
    moveCards(1);
  });

  teamPrev.addEventListener("click", () => {
    moveCards(-1);
  });

}