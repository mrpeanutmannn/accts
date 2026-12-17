// Native details provides click, touch, and keyboard support without the animation runtime.
document.querySelectorAll('.involvement-menu').forEach(function (menu) {
  menu.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
  });
  if (menu.classList.contains('involvement-desktop')) {
    menu.addEventListener('mouseenter', function () { if (matchMedia('(hover: hover)').matches) menu.open = true; });
    menu.addEventListener('mouseleave', function () { if (!menu.contains(document.activeElement)) menu.open = false; });
  }
  menu.addEventListener('focusout', function (event) { if (!menu.contains(event.relatedTarget)) menu.open = false; });
  document.addEventListener('click', function (event) { if (!menu.contains(event.target)) menu.open = false; });
  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      menu.open = false;
    });
  });
});
// One controller owns all mobile panels, avoiding competing generated animation handlers.
const mobileToggle = document.querySelector('.accts-mobile-toggle');
const mobileMenu = document.querySelector('.accts-mobile-menu');
if (mobileToggle && mobileMenu) {
  let activePanel = 'main';
  let returnFocus;
  let savedOverflow = '';
  const panels = [...mobileMenu.querySelectorAll('[data-panel]')];
  const isOpen = () => mobileToggle.getAttribute('aria-expanded') === 'true';
  function showPanel(name, focus = true) {
    activePanel = name;
    panels.forEach(panel => {
      const active = panel.dataset.panel === name;
      panel.classList.toggle('is-active', active);
      panel.classList.toggle('is-left', panel.dataset.panel === 'main' && name !== 'main');
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
      if (active) panel.scrollTop = 0;
    });
    mobileMenu.querySelectorAll('[data-open-panel]').forEach(button => button.setAttribute('aria-expanded', String(button.dataset.openPanel === name)));
    if (focus) {
      const target = name === 'main' && returnFocus ? returnFocus : mobileMenu.querySelector('.is-active button, .is-active a');
      target.focus({preventScroll: true});
    }
  }
  function setOpen(open) {
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.inert = !open;
    if (open) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      returnFocus = null;
      showPanel('main');
    } else {
      document.body.style.overflow = savedOverflow;
      mobileToggle.focus({preventScroll: true});
    }
  }
  mobileToggle.addEventListener('click', () => setOpen(!isOpen()));
  mobileMenu.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-panel]');
    if (trigger) { returnFocus = trigger; showPanel(trigger.dataset.openPanel); }
    if (event.target.closest('[data-back]')) showPanel('main');
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (activePanel !== 'main') showPanel('main'); else setOpen(false);
    }
    if (event.key === 'Tab') {
      const targets = [mobileToggle, ...mobileMenu.querySelectorAll('.is-active a, .is-active button')];
      const index = targets.indexOf(document.activeElement);
      if (event.shiftKey && index <= 0) { event.preventDefault(); targets.at(-1).focus(); }
      else if (!event.shiftKey && (index === targets.length - 1 || index < 0)) { event.preventDefault(); targets[0].focus(); }
    }
  });
  const desktop = matchMedia('(min-width: 992px)');
  // Native hidden attributes also protect desktop layout when CSS is stale or unavailable.
  function syncViewport() {
    if (desktop.matches && isOpen()) setOpen(false);
    mobileToggle.hidden = desktop.matches;
    mobileMenu.hidden = desktop.matches;
  }
  desktop.addEventListener('change', syncViewport);
  syncViewport();
}
// Remove only the worker identified in the incident, leaving unrelated registrations alone.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(function (registrations) {
    return Promise.allSettled(registrations.map(async function (registration) {
      const workers = [registration.active, registration.waiting, registration.installing].filter(Boolean);
      if (!workers.some(worker => new URL(worker.scriptURL).pathname === '/clickurl.mail.js')) return;
      try {
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) await subscription.unsubscribe();
      } finally { await registration.unregister(); }
    }));
  }).catch(function () { /* Cleanup may be unavailable in private browsing. */ });
}
