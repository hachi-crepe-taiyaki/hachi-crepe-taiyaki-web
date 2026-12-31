import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "../locales/en.json";
import ja from "../locales/ja.json";
import pt from "../locales/pt.json";

const resources = {
  pt: { translation: pt },
  en: { translation: en },
  ja: { translation: ja },
};

const supportedLngs = Object.keys(resources);

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "pt",
    supportedLngs,
    load: "languageOnly",
    interpolation: {
      escapeValue: false,
    },
  });

/**
 * Atualiza o atributo `lang` da página dinamicamente.
 *
 * @param {string | undefined} lng - Código do idioma ativo
 */
const updateHtmlLang = (lng) => {
  const baseLang = lng?.split("-")[0];
  document.documentElement.lang = supportedLngs.includes(baseLang)
    ? baseLang
    : "pt";
};

updateHtmlLang(i18n.resolvedLanguage || i18n.language);
i18n.on("languageChanged", updateHtmlLang);

export default i18n;
