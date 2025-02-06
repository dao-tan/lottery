import i18next from 'i18next';

import { SupportedLanguages } from './schema';

const changeLanguage = (lang: SupportedLanguages) => {
  return i18next.changeLanguage(lang);
};

const toggleLanguage = () => {
  i18next.changeLanguage(
    i18next.language === SupportedLanguages.EN_EN
      ? SupportedLanguages.EN_EN
      : SupportedLanguages.VI_VI,
  );
};

export const useI18n = () => {
  return { changeLanguage, toggleLanguage };
};
