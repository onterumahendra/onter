import { useCallback, useMemo, useState, type PropsWithChildren } from 'react';
import { MantineProvider } from '@mantine/core';
import { brand, THEME_VARIANTS, type ThemeVariant } from '../branding';
import { createAppTheme } from '../theme';
import { AppThemeContext } from '../contexts/appThemeContext';

const themeStorageKey = `brand.${brand.id}.theme`;

function readThemePreference(): ThemeVariant {
  try {
    const savedVariant = localStorage.getItem(themeStorageKey);
    return THEME_VARIANTS.find((variant) => variant === savedVariant) ?? 'blue';
  } catch (error) {
    console.warn('Unable to read the saved theme preference:', error);
    return 'blue';
  }
}

function saveThemePreference(variant: ThemeVariant): void {
  try {
    localStorage.setItem(themeStorageKey, variant);
  } catch (error) {
    console.warn('Unable to save the theme preference:', error);
  }
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const [variant, setVariantState] = useState<ThemeVariant>(readThemePreference);
  const theme = useMemo(() => createAppTheme(variant), [variant]);

  const setVariant = useCallback((nextVariant: ThemeVariant) => {
    setVariantState(nextVariant);
    saveThemePreference(nextVariant);
  }, []);

  const contextValue = useMemo(() => ({ variant, setVariant }), [variant, setVariant]);

  return (
    <AppThemeContext.Provider value={contextValue}>
      <MantineProvider theme={theme}>
        {children}
      </MantineProvider>
    </AppThemeContext.Provider>
  );
}
