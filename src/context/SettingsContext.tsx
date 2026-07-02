import React, { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { ThemeType, TempUnitType, WeatherProviderType } from '../types/weather';

interface SettingsContextProps {
  theme: ThemeType;
  unit: TempUnitType;
  provider: WeatherProviderType;
  setTheme: (theme: ThemeType) => void;
  setUnit: (unit: TempUnitType) => void;
  setProvider: (provider: WeatherProviderType) => void;
}

const SettingsContext = createContext<SettingsContextProps | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useLocalStorage<ThemeType>('wd_theme', 'system');
  const [unit, setUnit] = useLocalStorage<TempUnitType>('wd_unit', 'celsius');
  const [provider, setProvider] = useLocalStorage<WeatherProviderType>('wd_provider', 'openweathermap');

  // Apply theme class to document element
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    const applyTheme = (resolvedTheme: 'light' | 'dark') => {
      root.classList.add(resolvedTheme);
    };

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      applyTheme(systemTheme);

      // Listen to dynamic system preference changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        root.classList.remove('light', 'dark');
        applyTheme(e.matches ? 'dark' : 'light');
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      applyTheme(theme);
    }
  }, [theme]);

  return (
    <SettingsContext.Provider value={{ theme, unit, provider, setTheme, setUnit, setProvider }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
