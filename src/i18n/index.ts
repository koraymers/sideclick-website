import { DEFAULT_LOCALE, type LocaleCode } from './config';
import type { SiteTranslations } from './types';
import { en } from './locales/en';
import { tr } from './locales/tr';
import { es } from './locales/es';
import { zhHans } from './locales/zh-hans';
import { de } from './locales/de';
import { fr } from './locales/fr';
import { it } from './locales/it';
import { ru } from './locales/ru';

/**
 * Centralized translation map.
 * Adding a new language only requires registering its dictionary here
 * and adding its metadata to `SUPPORTED_LOCALES` in `src/i18n/config.ts`.
 */
export const TRANSLATIONS: Record<LocaleCode, SiteTranslations> = {
  en,
  tr,
  es,
  'zh-hans': zhHans,
  de,
  fr,
  it,
  ru,
};

export function getTranslations(locale: LocaleCode): SiteTranslations {
  return TRANSLATIONS[locale] ?? TRANSLATIONS[DEFAULT_LOCALE];
}

export * from './config';
export * from './types';
