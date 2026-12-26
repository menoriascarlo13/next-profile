export const THEMES = ['light', 'device', 'dark'] as const;

export type ThemeType = (typeof THEMES)[number];

/** Follows the setting of the visitor's phone or computer. */
export const DEFAULT_THEME: ThemeType = 'device';

export const THEME_STORAGE_KEY = 'theme';

/** The browser's own bar on phones. The same as `--ground` in custom-base.css. */
export const BAR_COLORS = { dark: '#1A0C38', light: '#3C1A78' };

/**
 * Runs in the <head>, before anything is drawn, so the page never shows the other colours first. The server always sends
 * `device`. src/tools/theme.ts does the same after a click.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark'){var c=${JSON.stringify(
  BAR_COLORS
)}[t];document.documentElement.dataset.theme=t;document.querySelectorAll('meta[name=theme-color]').forEach(function(m){m.content=c})}}catch(e){}`;
