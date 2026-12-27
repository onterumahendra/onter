import { Button, Menu } from '@mantine/core';
import { IconCheck, IconChevronDown } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { brand, THEME_VARIANTS, type ThemeVariant } from '../branding';
import { useAppTheme } from '../contexts/appThemeContext';

function ThemeSwatch({ variant }: { variant: ThemeVariant }) {
  return (
    <span
      aria-hidden="true"
      className="theme-switcher-swatch"
      style={{ backgroundColor: brand.themePalettes[variant][5] }}
    />
  );
}

export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { variant, setVariant } = useAppTheme();
  const selectedLabel = t(`app.themeOptions.${variant}`);

  return (
    <Menu position="bottom-end" offset={6} withinPortal transitionProps={{ duration: 0 }}>
      <Menu.Target>
        <Button
          aria-label={`${t('app.theme')}: ${selectedLabel}`}
          variant="subtle"
          size="xs"
          radius="md"
          color="blue"
          style={{ paddingRight: 0 }}
        >
          <span className="theme-switcher-trigger">
            <ThemeSwatch variant={variant} />
            <IconChevronDown size={14} aria-hidden="true" />
          </span>
        </Button>
      </Menu.Target>
      <Menu.Dropdown aria-label={t('app.theme')}>
        {THEME_VARIANTS.map((choice) => (
          <Menu.Item
            key={choice}
            aria-label={t(`app.themeOptions.${choice}`)}
            aria-current={variant === choice ? 'true' : undefined}
            leftSection={(
              <ThemeSwatch variant={choice} />
            )}
            rightSection={variant === choice ? <IconCheck size={14} aria-hidden="true" /> : null}
            onClick={() => setVariant(choice)}
          />
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
