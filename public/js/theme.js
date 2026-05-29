const THEME_KEY = 'shopease_theme';
const getStoredTheme = () => localStorage.getItem(THEME_KEY) || 'dark';

const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  const toggle = document.querySelector('#theme-toggle');
  if (toggle) {
    toggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
};

const loadTheme = () => {
  const theme = getStoredTheme();
  setTheme(theme);
};

const toggleTheme = () => {
  const current = document.documentElement.dataset.theme || 'light';
  const nextTheme = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, nextTheme);
  setTheme(nextTheme);
};

window.addEventListener('DOMContentLoaded', loadTheme);
window.addEventListener('click', (event) => {
  if (event.target.closest('#theme-toggle')) {
    event.preventDefault();
    toggleTheme();
  }
});
