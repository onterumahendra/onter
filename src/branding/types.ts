import type { MantineColorsTuple } from '@mantine/core';

export const THEME_VARIANTS = ['blue', 'red', 'green'] as const;

export type ThemeVariant = (typeof THEME_VARIANTS)[number];

export interface BrandConfig {
  id: string;
  name: string;
  appTitle: string;
  description: string;
  tagline: string;
  fontFamily: string;
  siteUrl: string;
  sourceUrl?: string;
  logoAsset: string;
  faviconAsset: string;
  socialImageAsset: string;
  filePrefix: string;
  accessGuideFilePrefix: string;
  recoveryRoadmapFilePrefix: string;
  themePalettes: Record<ThemeVariant, MantineColorsTuple>;
  accentPalette: MantineColorsTuple;
  rtlPdfFont?: {
    family: string;
    regularAsset: string;
    boldAsset: string;
  };
}
