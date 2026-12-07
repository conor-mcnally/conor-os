// The themes you can pick. Each id (apart from 'system') needs a matching
// [data-theme="…"] block in themes.css.
export const THEMES = [
  { id: 'system', name: 'System' }, // follows the computer's light / dark setting
  { id: 'light',  name: 'Light' },
  { id: 'dark',   name: 'Dark' },
  { id: 'skyrim', name: 'Skyrim' },
];

const DARK_QUERY = '(prefers-color-scheme: dark)';

// The theme to actually draw: 'system' becomes light or dark, unknown ids become light.
export function resolveTheme(id) {
  if (id === 'system') return window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';
  return THEMES.some(t => t.id === id) ? id : 'light';
}

export function applyTheme(id) {
  document.documentElement.dataset.theme = resolveTheme(id);
}

// While 'system' is picked, re-apply when the computer switches light / dark.
// Returns a function that stops listening.
export function followSystemTheme() {
  const query = window.matchMedia?.(DARK_QUERY);
  if (!query) return () => {};
  const onChange = () => applyTheme('system');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
