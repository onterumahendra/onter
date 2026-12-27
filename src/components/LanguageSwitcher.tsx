import { useEffect, useMemo, useState } from 'react';
import { Button, Menu, Select, Text } from '@mantine/core';
import { IconCheck, IconWorld, IconChevronDown } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/appStore';
import { getCountryLanguages } from '../constants/languages';
import i18n, { availableLocales, savePreferredLocale } from '../i18n';
import { loadCountryTranslations } from '../utils/i18nLoader';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const selectedCountry = useAppStore((state) => state.selectedCountry);
  const [error, setError] = useState<string | null>(null);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);
  const countryLanguages = useMemo(
    () => getCountryLanguages(selectedCountry)
      .filter(({ code }) => availableLocales.includes(code)),
    [selectedCountry],
  );

  const language = i18n.language || i18n.resolvedLanguage || 'en';
  const value = countryLanguages.some(({ code }) => code === language)
    ? language
    : countryLanguages.find(({ code }) => code === language.split('-')[0])?.code || 'en';
  const languageOptions = countryLanguages
    .map(({ code, name, nativeName, shortName }) => ({
      value: code,
      label: name === nativeName ? name : `${name} — ${nativeName}`,
      shortName,
    }));
  const selectedLanguage = languageOptions.find(({ value: code }) => code === value);

  const handleChange = async (nextLanguage: string) => {
    setError(null);
    setIsChangingLanguage(true);
    try {
      await loadCountryTranslations(selectedCountry, nextLanguage);
      savePreferredLocale(nextLanguage);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : t('app.languageChangeFailed');
      console.error('Failed to change application language:', cause);
      setError(message);
    } finally {
      setIsChangingLanguage(false);
    }
  };

  useEffect(() => {
    if (countryLanguages.some(({ code }) => code === language)) return;

    let isCurrent = true;
    void loadCountryTranslations(selectedCountry, 'en')
      .then(() => savePreferredLocale('en'))
      .catch((cause: unknown) => {
        const message = cause instanceof Error ? cause.message : t('app.languageChangeFailed');
        console.error('Failed to change application language:', cause);
        if (isCurrent) setError(message);
      });

    return () => {
      isCurrent = false;
    };
  }, [countryLanguages, language, selectedCountry, t]);

  if (!compact && countryLanguages.length < 2) return null;

  return (
    <div className={`language-switcher${compact ? ' language-switcher-compact' : ''}`}>
      {compact ? (
        <Menu position="bottom-end" offset={6} withinPortal>
          <Menu.Target>
            <Button
              aria-label={`${t('app.language')}: ${selectedLanguage?.label ?? value}`}
              variant="subtle"
              size="xs"
              radius="md"
              style={{ paddingRight: 0 }}
              leftSection={<IconWorld size={16} aria-hidden="true" />}
              loading={isChangingLanguage}
            >
              {selectedLanguage?.shortName ?? value}
              <IconChevronDown size={14} aria-hidden="true" />
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>{t('app.language')}</Menu.Label>
            {languageOptions.map(({ value: code, label }) => (
              <Menu.Item
                key={code}
                leftSection={code === value ? <IconCheck size={14} /> : null}
                disabled={isChangingLanguage}
                onClick={() => {
                  if (code !== value) void handleChange(code);
                }}
              >
                {label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      ) : (
        <Select
          label={t('app.language')}
          data={languageOptions}
          value={value}
          onChange={(nextLanguage) => {
            if (nextLanguage) void handleChange(nextLanguage);
          }}
          allowDeselect={false}
          disabled={isChangingLanguage}
          size="sm"
          radius="md"
          aria-label={t('app.language')}
        />
      )}
      {error && <Text role="alert" size="xs" c="red.7">{error}</Text>}
    </div>
  );
}
