import { getLocales } from 'expo-localization';
import en from '../i18n/en.json';

/**
 * Internationalization (i18n) Service
 * 
 * Supports multiple languages and locales
 * Currently supports: English
 * 
 * TODO: Add more languages (Afrikaans, Zulu, Xhosa)
 */

type Language = 'en' | 'af' | 'zu' | 'xh';

interface I18nStrings {
  [key: string]: any;
}

const translations: Record<Language, I18nStrings> = {
  en,
  af: en, // TODO: Add Afrikaans translations
  zu: en, // TODO: Add Zulu translations
  xh: en, // TODO: Add Xhosa translations
};

class I18nService {
  private currentLanguage: Language = 'en';

  constructor() {
    this.detectLanguage();
  }

  /**
   * Detect device language
   */
  private detectLanguage() {
    const locales = getLocales();
    const deviceLanguage = locales[0]?.languageCode as Language;

    if (deviceLanguage && translations[deviceLanguage]) {
      this.currentLanguage = deviceLanguage;
    } else {
      this.currentLanguage = 'en'; // Fallback to English
    }
  }

  /**
   * Get current language
   */
  getLanguage(): Language {
    return this.currentLanguage;
  }

  /**
   * Set language
   */
  setLanguage(language: Language) {
    if (translations[language]) {
      this.currentLanguage = language;
    }
  }

  /**
   * Get translation string
   */
  t(key: string, defaultValue?: string): string {
    const keys = key.split('.');
    let value: any = translations[this.currentLanguage];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return defaultValue || key;
      }
    }

    return typeof value === 'string' ? value : defaultValue || key;
  }

  /**
   * Get translation with interpolation
   */
  tWithParams(key: string, params: Record<string, string | number>): string {
    let text = this.t(key);

    Object.entries(params).forEach(([paramKey, paramValue]) => {
      text = text.replace(`{{${paramKey}}}`, String(paramValue));
    });

    return text;
  }

  /**
   * Get all translations for current language
   */
  getAll(): I18nStrings {
    return translations[this.currentLanguage];
  }

  /**
   * Add custom translations
   */
  addTranslations(language: Language, strings: I18nStrings) {
    if (!translations[language]) {
      translations[language] = {};
    }
    translations[language] = { ...translations[language], ...strings };
  }

  /**
   * Get available languages
   */
  getAvailableLanguages(): Language[] {
    return Object.keys(translations) as Language[];
  }
}

// Export singleton
export const i18n = new I18nService();

/**
 * React hook for i18n
 */
export const useTranslation = () => {
  return {
    t: (key: string) => i18n.t(key),
    tWithParams: (key: string, params: Record<string, string | number>) =>
      i18n.tWithParams(key, params),
    language: i18n.getLanguage(),
    setLanguage: (lang: Language) => i18n.setLanguage(lang),
  };
};
