// Robust mobile menu: works even if some elements/IDs are missing
(function () {
  const header   = document.getElementById('site-header') || document.querySelector('header');
  const backToTop= document.querySelector('.back-to-top');
  const toggleBtn= document.querySelector('.hamburger');
  const menu     = document.getElementById('primary-menu') || document.querySelector('.nav-links');
  const overlay  = document.querySelector('.nav-overlay'); // optional
  const main     = document.getElementById('main') || document.querySelector('main');
  let lastFocus  = null;

  if (!toggleBtn || !menu) return; // nothing to do

  // Header shadow + back-to-top
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 4);
    if (backToTop) backToTop.classList.toggle('active', window.scrollY > 400);
  };
  document.addEventListener('scroll', onScroll, { passive: true });

  const getFocusable = (root) =>
    root.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');

  const openMenu = () => {
    lastFocus = document.activeElement;
    menu.classList.add('active');
    menu.setAttribute('aria-hidden', 'false');
    if (overlay) { overlay.classList.add('active'); overlay.hidden = false; }
    document.body.classList.add('no-scroll');
    header && header.classList.add('menu-open');
    toggleBtn.classList.add('active');
    toggleBtn.setAttribute('aria-expanded', 'true');
    const f = getFocusable(menu); f.length && f[0].focus();
    main && main.setAttribute('inert', '');
  };

  const closeMenu = () => {
    menu.classList.remove('active');
    menu.setAttribute('aria-hidden', 'true');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.addEventListener('transitionend', () => (overlay.hidden = true), { once: true });
    }
    document.body.classList.remove('no-scroll');
    header && header.classList.remove('menu-open');
    toggleBtn.classList.remove('active');
    toggleBtn.setAttribute('aria-expanded', 'false');
    main && main.removeAttribute('inert');
    lastFocus && lastFocus.focus && lastFocus.focus();
  };

  const isOpen = () => menu.classList.contains('active');

  toggleBtn.addEventListener('click', () => (isOpen() ? closeMenu() : openMenu()));
  overlay && overlay.addEventListener('click', closeMenu);

  // Close on link click
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if (isOpen()) closeMenu(); }));

  // ESC + focus trap (only when open)
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key === 'Tab') {
      const f = Array.from(getFocusable(menu));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Optional swipe-to-close
  let startX = null;
  menu.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  menu.addEventListener('touchmove', (e) => {
    if (startX === null) return;
    const dx = e.touches[0].clientX - startX;
    if (dx > 60) { closeMenu(); startX = null; }
  }, { passive: true });
  menu.addEventListener('touchend', () => { startX = null; });

  // Back to top
  backToTop && backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
