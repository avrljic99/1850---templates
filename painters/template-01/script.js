(function () {
  'use strict';

  // Nav CTA reveal once hero CTA is out of view
  const header = document.getElementById('siteHeader');
  const heroCta = document.querySelector('.hero-cta');
  if (header && heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => header.classList.toggle('show-cta', !entry.isIntersecting),
      { threshold: 0 }
    ).observe(heroCta);
  }

  // Before/after compare sliders
  document.querySelectorAll('.compare').forEach((el) => {
    const set = (clientX) => {
      const r = el.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
      el.style.setProperty('--pos', pct + '%');
    };
    let dragging = false;
    const onDown = (e) => {
      dragging = true;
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
  document.querySelectorAll('[data-count]').forEach(animateCount);

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();
})();
