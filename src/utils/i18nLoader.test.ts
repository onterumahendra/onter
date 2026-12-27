import { describe, expect, it } from 'vite-plus/test';
import i18n from '../i18n';
import { getCountryLanguages } from '../constants/languages';
import {
  deepMergeTranslations,
  loadCountryTranslations,
} from './i18nLoader';

const englishCountryModules = import.meta.glob<Record<string, unknown>>('../i18n/*_en.json', {
  eager: true,
  import: 'default',
});
const chineseCountryModules = import.meta.glob<Record<string, unknown>>('../i18n/*_zh-CN.json', {
  eager: true,
  import: 'default',
});
const hindiCountryModules = import.meta.glob<Record<string, unknown>>('../i18n/*_hi.json', {
  eager: true,
  import: 'default',
});
const countryLocaleModules = import.meta.glob<Record<string, unknown>>('../i18n/*_*.json', {
  eager: true,
  import: 'default',
});

function hasSameJsonShape(source: unknown, translated: unknown): boolean {
  if (Array.isArray(source)) {
    return Array.isArray(translated)
      && source.length === translated.length
      && source.every((value, index) => hasSameJsonShape(value, translated[index]));
  }
  if (source !== null && typeof source === 'object') {
    if (translated === null || typeof translated !== 'object' || Array.isArray(translated)) {
      return false;
    }

    const sourceKeys = Object.keys(source).sort();
    const translatedKeys = Object.keys(translated).sort();
    return sourceKeys.length === translatedKeys.length
      && sourceKeys.every((key, index) =>
        key === translatedKeys[index]
        && hasSameJsonShape(
          (source as Record<string, unknown>)[key],
          (translated as Record<string, unknown>)[key],
        ),
      );
  }
  return typeof source === typeof translated;
}

function hasSameInterpolationTokens(source: unknown, translated: unknown): boolean {
  if (typeof source === 'string') {
    if (typeof translated !== 'string') return false;
    const tokens = (value: string) =>
      (value.match(/\{\{\s*[^{}]+?\s*\}\}/g) ?? [])
        .map((token) => token.slice(2, -2).trim())
        .sort();
    return JSON.stringify(tokens(source)) === JSON.stringify(tokens(translated));
  }
  if (Array.isArray(source)) {
    return Array.isArray(translated)
      && source.length === translated.length
      && source.every((value, index) => hasSameInterpolationTokens(value, translated[index]));
  }
  if (source !== null && typeof source === 'object') {
    if (translated === null || typeof translated !== 'object' || Array.isArray(translated)) {
      return false;
    }

    return Object.entries(source).every(([key, value]) =>
      hasSameInterpolationTokens(value, (translated as Record<string, unknown>)[key]),
    );
  }
  return true;
}

function getUrls(value: unknown): string[] {
  if (typeof value === 'string') {
    return value.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(getUrls);
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value).flatMap(getUrls);
  }
  return [];
}

function hasSameNumericTokens(source: unknown, translated: unknown): boolean {
  if (typeof source === 'string') {
    if (typeof translated !== 'string') return false;
    const numbers = (value: string) => value.match(/\d+(?:[.,]\d+)?/g) ?? [];
    return JSON.stringify(numbers(source)) === JSON.stringify(numbers(translated));
  }
  if (Array.isArray(source)) {
    return Array.isArray(translated)
      && source.length === translated.length
      && source.every((value, index) => hasSameNumericTokens(value, translated[index]));
  }
  if (source !== null && typeof source === 'object') {
    if (translated === null || typeof translated !== 'object' || Array.isArray(translated)) {
      return false;
    }

    return Object.entries(source).every(([key, value]) =>
      hasSameNumericTokens(value, (translated as Record<string, unknown>)[key]),
    );
  }
  return true;
}

describe('i18nLoader', () => {
  it('offers English and languages commonly spoken in each country', async () => {
    expect(getCountryLanguages('AU').map(({ code }) => code)).toEqual(['en', 'zh-CN', 'ar', 'hi']);
    expect(getCountryLanguages('CA').map(({ code }) => code)).toEqual(['en', 'fr', 'zh-CN', 'hi']);
    expect(getCountryLanguages('GB').map(({ code }) => code)).toEqual(['en', 'pl', 'cy', 'zh-CN', 'hi']);
    expect(getCountryLanguages('HK').map(({ code }) => code)).toEqual(['en', 'zh-HK', 'zh-CN', 'hi']);
    expect(getCountryLanguages('IN').map(({ code }) => code)).toEqual(['en', 'hi', 'bn', 'zh-CN']);
    expect(getCountryLanguages('IE').map(({ code }) => code)).toEqual(['en', 'ga', 'pl', 'zh-CN', 'hi']);
    expect(getCountryLanguages('JP').map(({ code }) => code)).toEqual(['en', 'ja', 'zh-CN', 'hi']);
    expect(getCountryLanguages('NZ').map(({ code }) => code)).toEqual(['en', 'mi', 'sm', 'zh-CN', 'hi']);
    expect(getCountryLanguages('SG').map(({ code }) => code)).toEqual(['en', 'zh-CN', 'ms', 'hi']);
    expect(getCountryLanguages('KR').map(({ code }) => code)).toEqual(['en', 'ko', 'zh-CN', 'hi']);
    expect(getCountryLanguages('US').map(({ code }) => code)).toEqual(['en', 'es', 'zh-CN', 'hi']);
    await expect(loadCountryTranslations('US', 'ar'))
      .rejects.toThrow('No ar translations are available for country "US"');
  });

  it('includes an empty country resource for every selected locale without translations', () => {
    const translatedLocales = new Set(['en', 'hi', 'zh-CN']);
    const countryCodes = ['AU', 'CA', 'GB', 'HK', 'IN', 'IE', 'JP', 'NZ', 'SG', 'KR', 'US'];
    for (const countryCode of countryCodes) {
      for (const { code } of getCountryLanguages(countryCode)) {
        const resource = countryLocaleModules[`../i18n/${countryCode}_${code}.json`];
        expect(resource, `${countryCode}_${code}.json`).toBeDefined();
        if (!translatedLocales.has(code)) {
          expect(resource, `${countryCode}_${code}.json placeholder`).toEqual({});
        }
      }
    }
  });

  it('deep-merges translations in fallback precedence order', () => {
    expect(
      deepMergeTranslations(
        { forms: { title: 'English', fields: { name: 'Name' } }, list: ['first', 'second'] },
        { forms: { title: 'French' }, list: ['premier'] },
        { forms: { fields: { name: 'Nom' } } },
      ),
    ).toEqual({
      forms: { title: 'French', fields: { name: 'Nom' } },
      list: ['premier'],
    });
  });

  it('loads the country delta over shared English strings', async () => {
    const translations = await loadCountryTranslations('CA', 'en');

    expect(translations.countryName).toBe('Canada');
    expect(translations.forms).toMatchObject({
      personalDetails: {
        title: 'Personal Details',
        fields: {
          sin: { label: 'Social Insurance Number (SIN)' },
          full_name: { errors: { required: 'Full legal name is required' } },
        },
      },
    });
    expect(translations.options).toMatchObject({
      province_territory: { AB: 'Alberta', BC: 'British Columbia' },
    });
  });

  it('loads Simplified Chinese global translations with English country fallback', async () => {
    const translations = await loadCountryTranslations('CA', 'zh-CN');

    expect(translations).toMatchObject({
      app: { language: '语言' },
      common: { loading: '正在加载……' },
      countryName: '加拿大',
    });
  });

  it('loads Hindi global and country-specific translations', async () => {
    const translations = await loadCountryTranslations('IN', 'hi');

    expect(translations).toMatchObject({
      app: { themeOptions: { blue: 'नीला' } },
      countryName: 'भारत',
      forms: {
        personalDetails: {
          description: 'कृपया अपनी व्यक्तिगत पहचान का विवरण दें',
        },
      },
    });
  });

  it('uses English resources for a supported locale with an empty translation placeholder', async () => {
    const translations = await loadCountryTranslations('CA', 'fr');

    expect(translations).toMatchObject({
      countryName: 'Canada',
      forms: { personalDetails: { title: 'Personal Details' } },
    });
  });

  it('resolves a restored locale after loading its bundles on startup', async () => {
    const previousLanguage = i18n.language;

    try {
      await i18n.changeLanguage('zh-CN');
      i18n.removeResourceBundle('zh-CN', 'translation');
      i18n.removeResourceBundle('zh-CN', 'country');
      await i18n.changeLanguage('en');
      await i18n.changeLanguage('zh-CN');

      expect(i18n.language).toBe('zh-CN');
      expect(i18n.resolvedLanguage).toBe('en');

      await loadCountryTranslations('CA', 'zh-CN');

      expect(i18n.language).toBe('zh-CN');
      expect(i18n.resolvedLanguage).toBe('zh-CN');
    } finally {
      await loadCountryTranslations('CA', previousLanguage);
    }
  });

  it('provides complete Simplified Chinese resources for every non-India country', () => {
    for (const [path, english] of Object.entries(englishCountryModules)) {
      const countryCode = path.match(/\/([A-Z]{2})_en\.json$/)?.[1];
      if (!countryCode || countryCode === 'IN') continue;

      const chinesePath = path.replace('_en.json', '_zh-CN.json');
      const chinese = chineseCountryModules[chinesePath];
      expect(chinese, `${countryCode} Simplified Chinese resource`).toBeDefined();
      expect(hasSameJsonShape(english, chinese), `${countryCode} translation structure`).toBe(true);
      expect(chinese?.countryName, `${countryCode} translated country name`).not.toBe(english.countryName);
    }
  });

  it('provides complete Hindi resources for every country', () => {
    for (const [path, english] of Object.entries(englishCountryModules)) {
      const countryCode = path.match(/\/([A-Z]{2})_en\.json$/)?.[1];
      if (!countryCode) continue;

      const hindiPath = path.replace('_en.json', '_hi.json');
      const hindi = hindiCountryModules[hindiPath];
      expect(hindi, `${countryCode} Hindi resource`).toBeDefined();
      expect(hasSameJsonShape(english, hindi), `${countryCode} Hindi translation structure`).toBe(true);
      expect(hasSameInterpolationTokens(english, hindi), `${countryCode} interpolation tokens`).toBe(true);
      // India's existing bundle repeats years in bilingual law names and spells out ordinal numbers.
      if (countryCode !== 'IN') {
        expect(hasSameNumericTokens(english, hindi), `${countryCode} numeric tokens`).toBe(true);
      }
      expect(getUrls(hindi), `${countryCode} URLs`).toEqual(getUrls(english));
      expect(hindi?.countryName, `${countryCode} translated country name`).not.toBe(english.countryName);
    }
  });
});
