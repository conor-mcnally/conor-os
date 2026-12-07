// The themes you can switch between. Each id needs a matching
// [data-theme="…"] block in themes.css.
export const THEMES = [
  { id: 'light',  name: 'Light' },
  { id: 'dark',   name: 'Dark' },
  { id: 'skyrim', name: 'Skyrim' },
];

export function applyTheme(id) {
  document.documentElement.dataset.theme = THEMES.some(t => t.id === id) ? id : THEMES[0].id;
}
