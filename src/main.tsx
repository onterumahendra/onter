import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@mantine/core/styles.css'
import '@mantine/dates/styles.css'
import './styles/fonts.css'
import './styles/components.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { AppThemeProvider } from './components/AppThemeProvider'
import { initialLocale, i18nReady } from './i18n'
import { DEFAULT_COUNTRY } from './constants'
import { getCountryLanguages } from './constants/languages'
import { loadCountryTranslations } from './utils/i18nLoader'

await i18nReady
if (initialLocale !== 'en' && getCountryLanguages(DEFAULT_COUNTRY).some(({ code }) => code === initialLocale)) {
  await loadCountryTranslations(DEFAULT_COUNTRY, initialLocale)
}

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

if (isIOS) {
  document.documentElement.classList.add('ios')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AppThemeProvider>
        <HashRouter>
          <App />
        </HashRouter>
      </AppThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
