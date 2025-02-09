import { initReactI18next } from 'react-i18next';

import i18n from 'i18next';

import en from './en-EN.json';
import vi from './vi-VI.json';
import { Language } from '../hooks/language/schema';

export const defaultNS = 'boilerplate' as const;

export const resources = {
  'en-EN': en,
  'vi-VI': vi,
} as const satisfies Record<Language, unknown>;

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    defaultNS,
    fallbackLng: 'vi-VI',
    lng: 'vi-VI',
    interpolation: { escapeValue: false }, // ✅ Cần có để thay thế biến
    resources,
  })
  .then(() => {
    // add capitalization formatter
    i18n.services.formatter?.add(
      'capitalize',
      (value: string) =>
        value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
    );
  });

export default i18n;
