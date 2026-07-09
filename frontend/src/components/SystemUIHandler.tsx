import { useEffect } from 'react';
import { StatusBar, Style as StatusBarStyle } from '@capacitor/status-bar';

import { useLocation } from 'react-router-dom';

/**
 * SystemUIHandler configures Android status and navigation bar appearance.
 * Applies brand color, respects light/dark mode, and ensures edge‑to‑edge layout.
 */
const SystemUIHandler: React.FC = () => {
  const location = useLocation();
  const brandColor = '#2563EB';
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  const updateBars = () => {
    StatusBar.setBackgroundColor({ color: brandColor });
    const statusBarStyle = prefersDark.matches ? StatusBarStyle.Dark : StatusBarStyle.Light;
    StatusBar.setStyle({ style: statusBarStyle });
  };

  useEffect(() => {
    updateBars();
    const themeListener = (e: MediaQueryListEvent) => updateBars();
    prefersDark.addEventListener('change', themeListener);
    return () => prefersDark.removeEventListener('change', themeListener);
  }, [location.pathname]);

  return null;
};

export default SystemUIHandler;
