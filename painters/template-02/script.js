(function () {
  'use strict';

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // Nav CTA reveal once hero CTA is out of view
  const header = document.getElementById('siteHeader');
  const heroCta = document.querySelector('.hero-cta');
  if (header && heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => header.classList.toggle('show-cta', !entry.isIntersecting),
      { threshold: 0 }
    ).observe(heroCta);
  }

  // Project filter
  const filterRow = document.getElementById('projectFilters');
  const projectGallery = document.getElementById('projectGallery');
  const projectsCount = document.querySelector('[data-projects-count]');
  if (filterRow && projectGallery) {
    const items = projectGallery.querySelectorAll('[data-category], .compare[data-category]');
    const refreshCount = () => {
      if (!projectsCount) return;
      const visible = [...items].filter((i) => !i.classList.contains('hidden')).length;
      projectsCount.textContent = '(' + String(visible).padStart(2, '0') + ')';
    };
    filterRow.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      filterRow.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      projectGallery.dataset.activeFilter = filter;
      items.forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hidden', !match);
      });
      refreshCount();
    });
    projectGallery.dataset.activeFilter = 'all';
    refreshCount();
  }

  // Before/after compare sliders
  document.querySelectorAll('.compare').forEach((el) => {
    if (!el.querySelector('.compare-hint')) {
      const hint = document.createElement('span');
      hint.className = 'compare-hint';
      hint.textContent = 'Drag to compare';
      el.appendChild(hint);
    }
    const set = (clientX) => {
      const r = el.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
      el.style.setProperty('--pos', pct + '%');
    };
    let dragging = false;
    const onDown = (e) => {
      dragging = true;
      el.classList.add('compare-touched');
      el.setPointerCapture?.(e.pointerId);
      set(e.clientX);
    };
    const onMove = (e) => { if (dragging) set(e.clientX); };
    const onUp = (e) => {
      dragging = false;
      el.releasePointerCapture?.(e.pointerId);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  });

  // Stat count-up
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const fmt = (n) => n.toLocaleString('en-US');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const value = Math.round(target * easeOut(t));
      el.textContent = fmt(value) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const statObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('[data-count]').forEach((el) => statObs.observe(el));
  } else {
    document.querySelectorAll('[data-count]').forEach(animateCount);
  }

  // Review carousel
  const carousel = document.getElementById('reviewCarousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel-track');
    const prev = carousel.querySelector('.carousel-btn-prev');
    const next = carousel.querySelector('.carousel-btn-next');
    const card = track.querySelector('.carousel-card');
    const step = () => (card?.getBoundingClientRect().width || 320) + 24;
    const updateButtons = () => {
      const max = track.scrollWidth - track.clientWidth - 1;
      prev.disabled = track.scrollLeft <= 0;
      next.disabled = track.scrollLeft >= max;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    updateButtons();
  }

  // Contact form
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      if (!data.get('name') || !data.get('email') || !data.get('message')) {
        status.style.color = '#c84a1f';
        status.textContent = 'Please fill in all required fields.';
        return;
      }
      status.style.color = '#2a8a4a';
      status.textContent = 'Thanks — we\'ll be in touch within 24 hours.';
      form.reset();
    });
  }

  // Stacked testimonials scroll parallax (Hatypo-style)
  const stacked = document.querySelector('.reviews-stacked');
  if (stacked && !window.matchMedia('(max-width: 980px)').matches) {
    const cards = stacked.querySelectorAll('.stacked-card');
    const speeds = [40, -50, 50, -40]; // px range per card; mixed up/down for offset feel
    let ticking = false;
    const update = () => {
      const rect = stacked.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / total));
      // map progress -0.5..0.5 around the centre
      const p = progress - 0.5;
      cards.forEach((card, i) => {
        const base = parseFloat(card.dataset.baseY || '0');
        const extra = speeds[i % speeds.length] * p * 2;
        card.style.transform = `translateY(${base + extra}px)`;
      });
      ticking = false;
    };
    // Read each card's existing transform translateY as its base
    cards.forEach((card) => {
      const t = getComputedStyle(card).transform;
      let y = 0;
      if (t && t !== 'none') {
        const m = t.match(/matrix\(([^)]+)\)/);
        if (m) y = parseFloat(m[1].split(',')[5] || 0);
      }
      card.dataset.baseY = String(y);
      card.style.willChange = 'transform';
      card.style.transition = 'transform 0.15s linear';
    });
    const onScroll = () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  }

  // Auto-hide top nav on scroll-down, reveal on scroll-up
  if (header) {
    let navLastY = window.scrollY;
    let navTicking = false;
    const TOP_THRESHOLD = 40;
    const DELTA = 8;
    const navUpdate = () => {
      const y = window.scrollY;
      const dy = y - navLastY;
      header.classList.toggle('is-scrolled', y > TOP_THRESHOLD);
      if (y < TOP_THRESHOLD) {
        header.classList.remove('is-hidden');
      } else if (dy > DELTA) {
        header.classList.add('is-hidden');
      } else if (dy < -DELTA) {
        header.classList.remove('is-hidden');
      }
      navLastY = y;
      navTicking = false;
    };
    const navOnScroll = () => {
      if (!navTicking) { requestAnimationFrame(navUpdate); navTicking = true; }
    };
    window.addEventListener('scroll', navOnScroll, { passive: true });
    navUpdate();
  }

  // Year
  document.querySelectorAll('#year, [data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
