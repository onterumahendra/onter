import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { fireEvent, render, screen } from '@testing-library/react';
import { brand } from '../branding';
import { AppThemeProvider } from './AppThemeProvider';
import { ThemeSwitcher } from './ThemeSwitcher';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const themeStorageKey = `brand.${brand.id}.theme`;

describe('ThemeSwitcher', () => {
  beforeEach(() => {
    localStorage.removeItem(themeStorageKey);
  });

  it('loads the saved theme and persists a new selection', async () => {
    localStorage.setItem(themeStorageKey, 'red');

    render(
      <AppThemeProvider>
        <ThemeSwitcher />
      </AppThemeProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'app.theme: app.themeOptions.red' });
    expect(trigger).toBeInTheDocument();
    expect(trigger.textContent).toBe('');

    fireEvent.click(trigger);
    const greenOption = await screen.findByRole('menuitem', { name: 'app.themeOptions.green' });
    expect(greenOption.textContent).toBe('');
    fireEvent.click(greenOption);

    expect(localStorage.getItem(themeStorageKey)).toBe('green');
    expect(screen.getByRole('button', { name: 'app.theme: app.themeOptions.green' })).toBeInTheDocument();
  });
});
