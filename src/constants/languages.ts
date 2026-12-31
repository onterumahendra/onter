const languageDefinitions = {
  en: { name: 'English', nativeName: 'English', shortName: 'EN' },
  'zh-CN': { name: 'Chinese (Simplified)', nativeName: '简体中文', shortName: '中文' },
  'zh-HK': { name: 'Cantonese', nativeName: '粵語', shortName: '粵語' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', shortName: 'HI' },
  ar: { name: 'Arabic', nativeName: 'العربية', shortName: 'AR' },
  fr: { name: 'French', nativeName: 'Français', shortName: 'FR' },
  pl: { name: 'Polish', nativeName: 'Polski', shortName: 'PL' },
  cy: { name: 'Welsh', nativeName: 'Cymraeg', shortName: 'CY' },
  bn: { name: 'Bengali', nativeName: 'বাংলা', shortName: 'BN' },
  ga: { name: 'Irish', nativeName: 'Gaeilge', shortName: 'GA' },
  ja: { name: 'Japanese', nativeName: '日本語', shortName: 'JA' },
  mi: { name: 'Māori', nativeName: 'Māori', shortName: 'MI' },
  sm: { name: 'Samoan', nativeName: 'Gagana Samoa', shortName: 'SM' },
  ms: { name: 'Malay', nativeName: 'Bahasa Melayu', shortName: 'MS' },
  ko: { name: 'Korean', nativeName: '한국어', shortName: 'KO' },
  es: { name: 'Spanish', nativeName: 'Español', shortName: 'ES' },
} as const;

export type LanguageCode = keyof typeof languageDefinitions;

type CountryLanguageDefinitions = Partial<
  Record<LanguageCode, (typeof languageDefinitions)[LanguageCode]>
>;

export const LANGUAGES = {
  AU: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    ar: languageDefinitions.ar,
    hi: languageDefinitions.hi,
  },
  CA: {
    en: languageDefinitions.en,
    fr: languageDefinitions.fr,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  GB: {
    en: languageDefinitions.en,
    pl: languageDefinitions.pl,
    cy: languageDefinitions.cy,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  HK: {
    en: languageDefinitions.en,
    'zh-HK': languageDefinitions['zh-HK'],
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  IN: {
    en: languageDefinitions.en,
    hi: languageDefinitions.hi,
    bn: languageDefinitions.bn,
    ar: languageDefinitions.ar,
    'zh-CN': languageDefinitions['zh-CN'],
  },
  IE: {
    en: languageDefinitions.en,
    ga: languageDefinitions.ga,
    pl: languageDefinitions.pl,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  JP: {
    en: languageDefinitions.en,
    ja: languageDefinitions.ja,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  NZ: {
    en: languageDefinitions.en,
    mi: languageDefinitions.mi,
    sm: languageDefinitions.sm,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  SG: {
    en: languageDefinitions.en,
    'zh-CN': languageDefinitions['zh-CN'],
    ms: languageDefinitions.ms,
    hi: languageDefinitions.hi,
  },
  KR: {
    en: languageDefinitions.en,
    ko: languageDefinitions.ko,
    'zh-CN': languageDefinitions['zh-CN'],
    hi: languageDefinitions.hi,
  },
  US: {
    en: languageDefinitions.en,
    es: languageDefinitions.es,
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
