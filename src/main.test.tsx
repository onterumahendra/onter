import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const roots = vi.hoisted(() => ({ createRoot: vi.fn(), render: vi.fn() }));
vi.mock('react-dom/client', () => ({ createRoot: roots.createRoot }));
vi.mock('./App', () => ({ default: () => null }));
vi.mock('./components/ErrorBoundary', () => ({ ErrorBoundary: ({ children }: { children: unknown }) => children }));
vi.mock('./components/AppThemeProvider', () => ({
  AppThemeProvider: ({ children }: { children: unknown }) => children,
}));
vi.mock('react-router-dom', () => ({ HashRouter: () => null }));
vi.mock('@mantine/core', () => ({ MantineProvider: () => null }));
vi.mock('./i18n', () => ({ initialLocale: 'en', i18nReady: Promise.resolve() }));
vi.mock('./utils/i18nLoader', () => ({ loadCountryTranslations: vi.fn() }));

beforeEach(() => {
  vi.resetModules();
  roots.render.mockReset();
  roots.createRoot.mockReturnValue({ render: roots.render });
  document.body.innerHTML = '<div id="root"></div>';
});

describe('application entry point', () => {
  it('mounts the application into the root element', async () => {
    await import('./main');
    expect(roots.createRoot).toHaveBeenCalledWith(document.getElementById('root'));
    expect(roots.render).toHaveBeenCalledTimes(1);
  }, 15000);
});
