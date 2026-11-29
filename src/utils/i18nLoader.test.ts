import { describe, expect, it } from 'vite-plus/test';
import i18n from '../i18n';
import { deepMergeTranslations, loadCountryTranslations } from './i18nLoader';

const englishCountryModules = import.meta.glob<Record<string, unknown>>('../i18n/*_en.json', {
  eager: true,
  import: 'default',
});
const chineseCountryModules = import.meta.glob<Record<string, unknown>>('../i18n/*_zh-CN.json', {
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

describe('i18nLoader', () => {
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
});
