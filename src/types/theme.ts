/**
 * Selected color scheme for the dashboard.
 */
export type Theme = 'light' | 'dark';

/**
 * Viewport coordinates where a theme transition should originate.
 */
export interface ThemeOrigin {
  x: number;
  y: number;
}

/**
 * Current theme and the toggle action returned by the theme hook.
 */
export interface ThemeState {
  theme: Theme;
  toggleTheme: (origin?: ThemeOrigin) => void;
}
