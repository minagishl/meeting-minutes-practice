import type { Language, TranslationKeys } from '../types';
import { en } from './en';
import { ja } from './ja';

const translations = {
  en,
  ja,
};

export class I18nService {
  private currentLanguage: Language = 'en';

  setLanguage(language: Language) {
    this.currentLanguage = language;
    localStorage.setItem('language', language);
  }

  getLanguage(): Language {
    const stored = localStorage.getItem('language') as Language;
    if (stored && (stored === 'en' || stored === 'ja')) {
      this.currentLanguage = stored;
      return stored;
    }
    return this.currentLanguage;
  }

  t(key: string): string {
    const keys = key.split('.');
    let value: any = translations[this.currentLanguage];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }
    }

    return typeof value === 'string' ? value : key;
  }

  getTranslations(): TranslationKeys {
    return translations[this.currentLanguage];
  }

  initialize() {
    this.currentLanguage = this.getLanguage();
  }
}

export const i18n = new I18nService();
