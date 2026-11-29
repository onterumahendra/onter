import { describe, expect, it } from 'vite-plus/test';
import i18n from '../i18n';
import { deepMergeTranslations, loadCountryTranslations } from './i18nLoader';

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
      countryName: 'Canada',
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
});
