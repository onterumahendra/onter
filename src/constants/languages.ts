const languageDefinitions = {
  en: { name: 'English', nativeName: 'English', shortName: 'EN' },
  'zh-CN': { name: 'Chinese (Simplified)', nativeName: '简体中文', shortName: '中文' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', shortName: 'HI' },
  ar: { name: 'Arabic', nativeName: 'العربية', shortName: 'AR' },
} as const;

export type LanguageCode = keyof typeof languageDefinitions;

type CountryLanguageDefinitions = Partial<
  Record<LanguageCode, (typeof languageDefinitions)[LanguageCode]>
>;

export const LANGUAGES = {
  AU: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  CA: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  GB: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  HK: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  IN: {
    en: languageDefinitions.en,
    hi: languageDefinitions.hi,
    ar: languageDefinitions.ar,
    'zh-CN': languageDefinitions['zh-CN'],
  },
  IE: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  JP: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  NZ: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  SG: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  KR: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  US: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
} as const satisfies Record<string, CountryLanguageDefinitions>;

export interface CountryLanguage {
  code: string;
  name: string;
  nativeName: string;
  shortName: string;
}

export function getCountryLanguages(countryCode: string): CountryLanguage[] {
  const countryLanguages = LANGUAGES[countryCode as keyof typeof LANGUAGES];
  if (!countryLanguages) return [];

  return Object.entries(countryLanguages).map(([code, details]) => ({
    code,
    ...details,
  }));
}

export function getLanguageCatalogCodes(): string[] {
  return [...new Set(Object.values(LANGUAGES).flatMap((countryLanguages) =>
    Object.keys(countryLanguages),
  ))];
}
