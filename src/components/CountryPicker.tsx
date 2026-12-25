import { useState } from 'react';
import { Button, Drawer, Group, Stack, Text, TextInput } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconSearch,
} from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { getAvailableCountries } from '../constants';
import { publicAsset } from '../utils/paths';

const countries = getAvailableCountries();

interface CountryPickerProps {
  selectedCountry: string;
  onSelectCountry: (countryCode: string) => void;
}

export function CountryPicker({ selectedCountry, onSelectCountry }: CountryPickerProps) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState('');

  const selectedOption = countries.find(({ code }) => code === selectedCountry);
  const selectedName = selectedOption?.name ?? selectedCountry;
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredCountries = countries.filter(({ code, name }) =>
    `${name} ${code}`.toLocaleLowerCase().includes(normalizedSearch),
  );

  const closePicker = () => {
    setOpened(false);
    setSearch('');
  };

  return (
    <>
      <Stack gap={6}>
        <Text fw={500} size="sm">
          {t('introduction.country.label')}
        </Text>
        <Text id="country-picker-description" size="sm" c="dimmed">
          {t('introduction.country.description')}
        </Text>
        <Button
          id="country-picker-trigger"
          fullWidth
          size="md"
          variant="light"
          color="gray"
          radius="md"
          rightSection={
            isMobile
              ? <IconChevronDown size={16} aria-hidden="true" />
              : <IconChevronRight size={16} aria-hidden="true" />
          }
          aria-label={`${t('introduction.country.label')}: ${selectedName}`}
          aria-describedby="country-picker-description"
          aria-haspopup="dialog"
          aria-expanded={opened}
          aria-controls="country-picker-drawer"
          onClick={() => setOpened(true)}
          styles={{
            inner: { justifyContent: 'space-between' },
            label: { flex: 1, textAlign: 'left' },
          }}
        >
          <Group gap="sm" wrap="nowrap">
            <img
              src={publicAsset(`flags/${selectedCountry.toLowerCase()}.svg`)}
              alt=""
              aria-hidden="true"
              className="country-picker-flag"
            />
            <Text fw={500} truncate>
              {selectedName}
            </Text>
          </Group>
        </Button>
      </Stack>

      <Drawer
        id="country-picker-drawer"
        opened={opened}
        onClose={closePicker}
        title={t('introduction.country.label')}
        position={isMobile ? 'bottom' : 'right'}
        size={isMobile ? '85%' : 'md'}
        padding="md"
        radius={isMobile ? 'lg' : undefined}
        overlayProps={{ backgroundOpacity: 0.45, blur: 1 }}
        styles={isMobile ? {
          content: {
            borderTopLeftRadius: 'var(--mantine-radius-lg)',
            borderTopRightRadius: 'var(--mantine-radius-lg)',
          },
          body: {
            paddingBottom: 'max(var(--mantine-spacing-md), env(safe-area-inset-bottom))',
          },
        } : undefined}
      >
        <Stack gap="md">
          <TextInput
            aria-label={t('introduction.country.search')}
            placeholder={t('introduction.country.search')}
            leftSection={<IconSearch size={16} aria-hidden="true" />}
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            autoFocus={!isMobile}
          />
          {filteredCountries.length > 0 ? (
            <Stack
              gap="xs"
              className="country-picker-options"
              role="group"
              aria-label={t('introduction.country.label')}
            >
              {filteredCountries.map(({ code, name }) => {
                const isSelected = code === selectedCountry;
                return (
                  <Button
                    key={code}
                    fullWidth
                    variant={isSelected ? 'light' : 'subtle'}
                    color={isSelected ? 'blue' : 'gray'}
                    rightSection={isSelected ? <IconCheck size={18} aria-hidden="true" /> : null}
                    aria-pressed={isSelected}
                    onClick={() => {
                      onSelectCountry(code);
                      closePicker();
                    }}
                    styles={{
                      root: {
                        minHeight: 52,
                        paddingInline: 'var(--mantine-spacing-md)',
                        paddingBlock: 'var(--mantine-spacing-xs)',
                      },
                      inner: { justifyContent: 'space-between' },
                      label: { flex: 1, textAlign: 'left' },
                    }}
                  >
                    <Group gap="sm" wrap="nowrap">
                      <img
                        src={publicAsset(`flags/${code.toLowerCase()}.svg`)}
                        alt=""
                        aria-hidden="true"
                        className="country-picker-flag"
                      />
                      <Text>{name}</Text>
                    </Group>
                  </Button>
                );
              })}
            </Stack>
          ) : (
            <Text role="status" c="dimmed" ta="center" py="xl">
              {t('introduction.country.noResults')}
            </Text>
          )}
        </Stack>
      </Drawer>
    </>
  );
}
