import React, { useEffect } from 'react';
import useTheme from '../hooks/useTheme';

type Props = {
  children: React.ReactNode;
};

const ThemeProvider: React.FC<Props> = ({ children }) => {
  const { effectiveTheme } = useTheme();

  useEffect(() => {
    // Ensure the theme is applied on mount
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(effectiveTheme);
  }, [effectiveTheme]);

  return <>{children}</>;
};

export default ThemeProvider;
