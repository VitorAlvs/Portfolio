/**
 * Theme Controller (Dark <-> Light)
 * - Syncs [data-theme], <meta name="color-scheme">, <meta name="theme-color">
 * - Dark mode displays Sun icon ("Ativar modo claro"); Light mode displays Moon icon ("Ativar modo escuro")
 * - Respects prefers-color-scheme on first visit (fallback dark), persists user override in localStorage
 * - Syncs across open tabs via window 'storage' event
 */

const STORAGE_KEY = 'vitoralvs-theme';
const root = document.documentElement;
const toggleBtn = document.getElementById('theme-toggle');
const metaScheme = document.querySelector('meta[name="color-scheme"]');
const metaThemeColor = document.querySelector('meta[name="theme-color"]');

function readStoredTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function getSystemPreference() {
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

function applyTheme(theme) {
  const resolved = theme === 'light' ? 'light' : 'dark';
  root.setAttribute('data-theme', resolved);

  if (metaScheme) {
    metaScheme.setAttribute('content', resolved);
  }
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', resolved === 'light' ? '#F4F4F5' : '#0B0D10');
  }

  if (toggleBtn) {
    const isLight = resolved === 'light';
    toggleBtn.setAttribute(
      'aria-label',
      isLight ? 'Ativar modo escuro' : 'Ativar modo claro'
    );
    toggleBtn.setAttribute('aria-pressed', String(isLight));
  }
}

function initTheme() {
  const initial = readStoredTheme() || root.getAttribute('data-theme') || getSystemPreference();
  applyTheme(initial);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      writeStoredTheme(next);
      applyTheme(next);
    });
  }

  // React to OS theme changes only when the user has not explicitly saved a preference
  if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const handleSystemChange = (event) => {
      if (readStoredTheme() === null) {
        applyTheme(event.matches ? 'light' : 'dark');
      }
    };
    mediaQuery.addEventListener('change', handleSystemChange);
  }

  // Keep theme synchronized across tabs
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    const next = event.newValue === 'light' || event.newValue === 'dark'
      ? event.newValue
      : getSystemPreference();
    applyTheme(next);
  });
}

initTheme();
