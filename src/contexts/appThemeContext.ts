import { createContext, useContext } from 'react';
import type { ThemeVariant } from '../branding';

export interface AppThemeContextValue {
  variant: ThemeVariant;
  setVariant: (variant: ThemeVariant) => void;
}

export const AppThemeContext = createContext<AppThemeContextValue | null>(null);

export function useAppTheme(): AppThemeContextValue {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within AppThemeProvider');
  }
  return context;
}
