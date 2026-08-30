/* ============================================================
   main.js — Portfolio Interactive Logic
   ============================================================ */

/* ──────────────────────────────────────────────
   1. PARTICLE CANVAS BACKGROUND
   ────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const particles = [];
  const NUM_PARTICLES = 90;
  const CONNECT_DIST = 130;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < NUM_PARTICLES; i++) {
    particles.push({
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r:  Math.random() * 2 + 1,
      a:  Math.random() * 0.5 + 0.15
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // update & draw dots
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(79, 131, 255, ${p.a})`;
      ctx.fill();
    });

    // draw lines between near particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          const alpha = (1 - dist / CONNECT_DIST) * 0.2;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(79, 131, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }
  draw();
})();

/* ──────────────────────────────────────────────
   2. TYPEWRITER EFFECT
   ────────────────────────────────────────────── */
(function initTypewriter() {
  const el = document.getElementById('role-typewriter');
  if (!el) return;

  const phrases = [
    'Scalable Backend Systems',
    'Cloud-Native Applications',
    'Full-Stack Web Solutions',
    'RESTful APIs & Microservices',
    'High-Performance Java Apps',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let wait      = 2600; // ms to wait before deleting

  function tick() {
    const current = phrases[phraseIdx];

    if (deleting) {
      el.textContent = current.slice(0, charIdx--);
      if (charIdx < 0) {
        deleting  = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        charIdx   = 0;
        setTimeout(tick, 500);
        return;
      }
      setTimeout(tick, 40);
    } else {
      el.textContent = current.slice(0, charIdx++);
      if (charIdx > current.length) {
        deleting = true;
        setTimeout(tick, wait);
        return;
      }
      setTimeout(tick, 80);
    }
  }
  setTimeout(tick, 800);
})();

/* ──────────────────────────────────────────────
   3. SCROLL-SPY NAVBAR
   ────────────────────────────────────────────── */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    // scrolled class for bg
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // active link highlight
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  const hamburger  = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('nav-mobile-menu');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileMenu.setAttribute('aria-hidden', !isOpen);
  });

  // close mobile menu on link click
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    });
  });
})();

/* ──────────────────────────────────────────────
   4. INTERSECTION OBSERVER — REVEAL ON SCROLL
   ────────────────────────────────────────────── */
(function initReveal() {
  const options = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // stagger delay for grid children
        const delay = (entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, options);

  // Observe all animated elements
  const selectors = [
    '.edu-card',
    '.skill-category',
    '.project-card',
    '.cert-card',
    '.achievement-card',
  ];

  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, idx) => {
      el.dataset.delay = idx * 100;
      observer.observe(el);
    });
  });
})();

/* ──────────────────────────────────────────────
   5. ANIMATED STAT COUNTERS
   ────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  let started = false;

  function runCounters() {
    counters.forEach(counter => {
      const target = parseFloat(counter.dataset.target);
      const isFloat = target % 1 !== 0;
      const duration = 1800;
      const start = performance.now();

      function step(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        const value    = eased * target;

        counter.textContent = isFloat
          ? value.toFixed(1)
          : Math.floor(value).toString();

        if (progress < 1) requestAnimationFrame(step);
        else counter.textContent = isFloat ? target.toFixed(1) : target.toString();
      }

      requestAnimationFrame(step);
    });
  }

  const heroSection = document.getElementById('hero');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !started) {
        started = true;
        setTimeout(runCounters, 1000);
      }
    });
  }, { threshold: 0.5 });

  if (heroSection) counterObserver.observe(heroSection);
})();

/* ──────────────────────────────────────────────
   6. CARD MOUSE-TILT EFFECT (project cards)
   ────────────────────────────────────────────── */
(function initTilt() {
  const cards = document.querySelectorAll('.project-card, .cert-card, .achievement-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width  / 2;
      const cy = rect.height / 2;
      const rotX = ((y - cy) / cy) * -4;
      const rotY = ((x - cx) / cx) *  4;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ──────────────────────────────────────────────
   7. SMOOTH ANCHOR SCROLLING
   ────────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = 72; // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ──────────────────────────────────────────────
   8. ACTIVE NAV LINK UNDERLINE INDICATOR
   ────────────────────────────────────────────── */
(function initActiveIndicator() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  const aboutLink = document.querySelector('a[href="#about"]');
  if (!aboutLink) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) aboutLink.classList.add('active');
      else aboutLink.classList.remove('active');
    });
  }, { threshold: 0.1 });

  obs.observe(hero);
})();

/* ──────────────────────────────────────────────
   9. GLOWING CURSOR TRAIL (subtle)
   ────────────────────────────────────────────── */
(function initCursorGlow() {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    pointer-events: none;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(79,131,255,0.07) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: left 0.15s ease, top 0.15s ease;
    z-index: 0;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
})();

console.log('%c Saraschandra Pathakota — Portfolio Loaded ✓', 'color:#4f83ff;font-size:14px;font-weight:bold;');
