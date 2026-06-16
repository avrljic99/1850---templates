(function () {
  'use strict';

  // Mobile nav toggle
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  toggle.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => nav.classList.remove('open'))
  );

  // Contact form
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (!data.get('name') || !data.get('email') || !data.get('message')) {
      status.style.color = '#c84a1f';
      status.textContent = 'Please fill in all fields.';
      return;
    }
    status.style.color = '#2a8a4a';
    status.textContent = 'Thanks — we\'ll be in touch within 24 hours.';
    form.reset();
  });

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();
})();
