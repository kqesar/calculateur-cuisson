import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Messages_en from "../public/translations/Messages_en.json";
// Import des fichiers de traduction
import Messages_fr from "../public/translations/Messages_fr.json";

const resources = {
  en: {
    translation: Messages_en,
  },
  fr: {
    translation: Messages_fr,
  },
};

i18n.use(initReactI18next).init({
  debug: false,
  fallbackLng: "fr",
  interpolation: {
    escapeValue: false,
  },
  lng: "fr", // langue par défaut
  resources,
});

export default i18n;
