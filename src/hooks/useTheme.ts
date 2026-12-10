import { useSyncExternalStore } from 'react';

const systemTheme = window.matchMedia('(prefers-color-scheme: light)');

function getTheme() {
  const choice = document.documentElement.dataset.theme;
  if (choice === 'dark' || choice === 'light') return choice;
  return systemTheme.matches ? 'light' : 'dark';
}

export function subscribeToTheme(onChange: () => void) {
  window.addEventListener('themechange', onChange);
  systemTheme.addEventListener('change', onChange);
  return () => {
    window.removeEventListener('themechange', onChange);
    systemTheme.removeEventListener('change', onChange);
  };
}

export function toggleTheme() {
  const theme = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // The choice still applies to the current page.
  }
  window.dispatchEvent(new Event('themechange'));
}

export default function useTheme() {
  return useSyncExternalStore(subscribeToTheme, getTheme);
}
