(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav-links');
  const mobileLayout = window.matchMedia('(max-width: 860px)');

  function setMenu(open, restoreFocus = false) {
    if (!menuToggle) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (restoreFocus) menuToggle.focus();
  }

  menuToggle?.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  nav?.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !mobileLayout.matches) return;

    setMenu(false);
    const id = link.hash?.slice(1);
    const destination = id ? document.getElementById(id) : null;
    if (destination) {
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
      setMenu(false, true);
    }
  });

  document.addEventListener('click', (event) => {
    if (menuToggle?.getAttribute('aria-expanded') === 'true' && header && !header.contains(event.target)) {
      setMenu(false);
    }
  });

  mobileLayout.addEventListener('change', () => setMenu(false));

  const progress = document.querySelector('.scroll-progress');
  const locations = [...(nav?.querySelectorAll('a:not(.button)') || [])]
    .map((link) => ({
      link,
      section: document.getElementById(link.hash.slice(1))
    }))
    .filter((item) => item.section);

  let scrollFrame = 0;

  function updateScrollState() {
    scrollFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + fraction + ')';

    const readingLine = (header?.offsetHeight || 76) + 40;
    let active = locations[0];
    for (const loc of locations) {
      if (loc.section.getBoundingClientRect().top <= readingLine) active = loc;
    }

    for (const loc of locations) {
      if (loc === active) loc.link.setAttribute('aria-current', 'location');
      else loc.link.removeAttribute('aria-current');
    }
  }

  function queueScrollUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollState);
  }

  window.addEventListener('scroll', queueScrollUpdate, { passive: true });
  window.addEventListener('resize', queueScrollUpdate);
  window.addEventListener('load', queueScrollUpdate);
  updateScrollState();
})();
