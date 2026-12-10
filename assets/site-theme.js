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

  try {
    applyPreference(window.localStorage.getItem(storageKey));
  } catch {
    // The theme can still be changed during this visit if storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.getElementById('site-theme');
    const pictures = document.querySelectorAll('.screenshot-frame picture');

    function refreshAppearance() {
      picker.querySelector(`input[value="${preference}"]`).checked = true;
      const dark = preference === 'dark' || (preference === 'system' && systemDark.matches);
      pictures.forEach(picture => {
        const source = picture.querySelector('source');
        source.media = preference === 'system' ? '(prefers-color-scheme: dark)' : dark ? 'all' : 'not all';
        picture.closest('a').href = dark ? source.srcset : picture.querySelector('img').src;
      });
    }

    picker.addEventListener('change', event => {
      applyPreference(event.target.value);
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
    picker.hidden = false;
  });
})();
