/*
 * Navigation dropdown fallback.
 *
 * The generated runtime normally opens these menus by adding `w--open`.
 * This small layer keeps the production nav dependable if a page-specific
 * script error prevents that generated handler from binding.
 */
(function () {
  function initNavDropdowns() {
    const dropdowns = document.querySelectorAll('.navbar .w-dropdown[data-hover="true"]');

    dropdowns.forEach(function (dropdown) {
      const toggle = dropdown.querySelector(':scope > .w-dropdown-toggle');
      const list = dropdown.querySelector(':scope > .w-dropdown-list');
      let closeTimer;

      if (!toggle || !list) {
        return;
      }

      function openDropdown() {
        window.clearTimeout(closeTimer);
        dropdown.classList.add('w--open');
        toggle.classList.add('w--open');
        list.classList.add('w--open');
        toggle.setAttribute('aria-expanded', 'true');
      }

      function closeDropdown() {
        window.clearTimeout(closeTimer);
        dropdown.classList.remove('w--open');
        toggle.classList.remove('w--open');
        list.classList.remove('w--open');
        toggle.setAttribute('aria-expanded', 'false');
      }

      function scheduleClose() {
        window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(closeDropdown, 120);
      }

      dropdown.addEventListener('mouseenter', openDropdown);
      dropdown.addEventListener('mouseleave', scheduleClose);

      toggle.addEventListener('focus', openDropdown);
      dropdown.addEventListener('focusout', function (event) {
        if (!dropdown.contains(event.relatedTarget)) {
          scheduleClose();
        }
      });

      toggle.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          closeDropdown();
          return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDropdown();
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavDropdowns);
  } else {
    initNavDropdowns();
  }
})();
