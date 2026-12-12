(() => {
  const storageKey = 'ofcal-site-appearance';
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let preference = 'system';

  function applyPreference(value) {
    preference = value === 'light' || value === 'dark' ? value : 'system';
    if (preference === 'system') delete root.dataset.theme;
    else root.dataset.theme = preference;
  }

  function isDark() {
    return preference === 'dark' || (preference === 'system' && systemDark.matches);
  }

  try {
    applyPreference(window.localStorage.getItem(storageKey));
  } catch {
    // The theme can still be changed during this visit if storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('site-theme');
    const icons = toggle.querySelectorAll('[data-theme-icon]');
    const pictures = document.querySelectorAll('.screenshot-frame picture');

    function refreshAppearance() {
      const dark = isDark();
      const nextTheme = dark ? 'light' : 'dark';
      const label = 'Switch to ' + nextTheme + ' mode';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      icons.forEach(icon => icon.toggleAttribute('hidden', icon.dataset.themeIcon !== nextTheme));

      pictures.forEach(picture => {
        const source = picture.querySelector('source');
        source.media = preference === 'system' ? '(prefers-color-scheme: dark)' : dark ? 'all' : 'not all';
        picture.closest('a').href = dark ? source.srcset : picture.querySelector('img').src;
      });
    }

    toggle.addEventListener('click', () => {
      applyPreference(isDark() ? 'light' : 'dark');
      try {
        window.localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the selected appearance on this page.
      }
      refreshAppearance();
    });
    systemDark.addEventListener('change', refreshAppearance);
    window.addEventListener('storage', event => {
      if (event.key !== storageKey && event.key !== null) return;
      applyPreference(event.newValue);
      refreshAppearance();
    });
    refreshAppearance();
    toggle.hidden = false;
  });
})();
