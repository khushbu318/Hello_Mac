// theme.js — Light/dark theme toggle synced with localStorage and prefers-color-scheme.

import { getSavedTheme, saveTheme } from './store.js';

function getSystemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme, toggleBtn) {
  document.documentElement.setAttribute('data-theme', theme);
  if (toggleBtn) {
    const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    toggleBtn.setAttribute('aria-label', nextLabel);
    toggleBtn.setAttribute('title', nextLabel);
    toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
  }
}

export function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  const initial = getSavedTheme() || document.documentElement.getAttribute('data-theme') || getSystemTheme();
  applyTheme(initial, toggleBtn);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, toggleBtn);
      saveTheme(next);
    });
  }

  // Follow OS changes only when the user has not chosen a manual override
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (event) => {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? 'dark' : 'light', toggleBtn);
      }
    };
    if (mq.addEventListener) {
      mq.addEventListener('change', handler);
    }
  }
}
