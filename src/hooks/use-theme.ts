import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Theme, ThemeOrigin, ThemeState } from '@/types/theme';

const STORAGE_KEY = 'burn-theme';

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark';
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setRevealOrigin(origin?: ThemeOrigin): void {
  const root = document.documentElement;
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  root.style.setProperty('--theme-x', `${x}px`);
  root.style.setProperty('--theme-y', `${y}px`);
  root.style.setProperty('--theme-radius', `${radius}px`);
}

/**
 * Tracks and persists the dashboard color scheme.
 *
 * @returns Active theme and a toggle action.
 */
export function useTheme(): ThemeState {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isTheme(stored)) setTheme(stored);
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = (origin?: ThemeOrigin): void => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    window.localStorage.setItem(STORAGE_KEY, next);
    const apply = (): void => {
      applyTheme(next);
      setTheme(next);
    };
    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
      apply();
      return;
    }
    setRevealOrigin(origin);
    document.startViewTransition(() => flushSync(apply));
  };

  return { theme, toggleTheme };
}
