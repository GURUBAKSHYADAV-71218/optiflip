import { getPassport, updatePassport, type ThemeChoice } from './passport';

/** The theme that is actually shown, after resolving "system". */
export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'light' | 'dark' {
  if (choice === 'system') return prefersDark ? 'dark' : 'light';
  return choice;
}

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyTheme(choice: ThemeChoice): 'light' | 'dark' {
  const shown = resolveTheme(choice, systemPrefersDark());
  const root = document.documentElement;
  root.dataset.theme = shown;
  root.style.colorScheme = shown;
  return shown;
}

/** Applies the saved theme before the first render, and follows the system setting while "system" is chosen. */
export function initTheme(): void {
  applyTheme(getPassport().preferences.theme);
  if (typeof window.matchMedia === 'function') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      const choice = getPassport().preferences.theme;
      if (choice === 'system') applyTheme(choice);
    });
  }
}

export function setThemeChoice(choice: ThemeChoice): void {
  applyTheme(choice);
  updatePassport((p) => ({ ...p, preferences: { ...p.preferences, theme: choice } }));
}
