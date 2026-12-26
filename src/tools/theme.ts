import { BAR_COLORS, DEFAULT_THEME, THEME_STORAGE_KEY, THEMES, ThemeType } from '@/configs/theme';

const parseTheme = (value?: string | null): ThemeType => THEMES.find((theme) => theme === value) ?? DEFAULT_THEME;

/** The choice on the page itself, which the script in the <head> has set. */
export const getTheme = (): ThemeType => parseTheme(document.documentElement.dataset.theme);

const showTheme = (theme: ThemeType) => {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    // There is one for each setting of the device
    const deviceTheme = meta.media.includes('dark') ? 'dark' : 'light';
    meta.setAttribute('content', BAR_COLORS[theme === 'device' ? deviceTheme : theme]);
  });
};

const listeners = new Set<() => void>();

export const setTheme = (theme: ThemeType) => {
  showTheme(theme);
  listeners.forEach((listener) => listener());
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Browsers can block it. The choice then lasts until the page is loaded again.
  }
};

// Another tab changed the choice, or this page comes back from the browser's memory with an old one
const followStorage = (event: PageTransitionEvent | StorageEvent) => {
  if ('persisted' in event ? !event.persisted : event.key !== null && event.key !== THEME_STORAGE_KEY) return;
  try {
    showTheme(parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY)));
    listeners.forEach((listener) => listener());
  } catch {
    // Keep the current choice
  }
};

export const subscribeToTheme = (onChange: () => void) => {
  if (listeners.size === 0) {
    window.addEventListener('storage', followStorage);
    window.addEventListener('pageshow', followStorage);
  }
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
    if (listeners.size > 0) return;
    window.removeEventListener('storage', followStorage);
    window.removeEventListener('pageshow', followStorage);
  };
};
