import { useCallback, useEffect } from 'react';
import { create } from 'zustand';

export type Theme = 'light' | 'dark' | 'system';

type ThemeState = {
  theme: Theme;
  effectiveTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
};

const THEME_STORAGE_KEY = 'genu-theme-preference';

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

const getStoredTheme = (): Theme => {
  if (typeof window === 'undefined') return 'system';
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
};

const calculateEffectiveTheme = (theme: Theme): 'light' | 'dark' => {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
};

const useThemeStore = create<ThemeState>((set) => {
  const initialTheme = getStoredTheme();
  const initialEffectiveTheme = calculateEffectiveTheme(initialTheme);

  return {
    theme: initialTheme,
    effectiveTheme: initialEffectiveTheme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      const effectiveTheme = calculateEffectiveTheme(theme);
      set({ theme, effectiveTheme });
    },
  };
});

const useTheme = () => {
  const { theme, effectiveTheme, setTheme } = useThemeStore();

  const updateSystemTheme = useCallback(() => {
    const currentTheme = useThemeStore.getState().theme;
    if (currentTheme === 'system') {
      const newEffectiveTheme = getSystemTheme();
      useThemeStore.setState({ effectiveTheme: newEffectiveTheme });
    }
  }, []);

  useEffect(() => {
    // Apply theme to document
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(effectiveTheme);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = () => {
      updateSystemTheme();
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Legacy browsers
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, [effectiveTheme, updateSystemTheme]);

  return {
    theme,
    effectiveTheme,
    setTheme,
  };
};

export default useTheme;
