import i18n from "i18next";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";

i18n
  .use(initReactI18next)
  .use(
    resourcesToBackend(
      (language: string) =>
        import(`../public/translations/Messages_${language}.json`),
    ),
  )
  .init({
    debug: false,
    fallbackLng: "fr",
    interpolation: {
      escapeValue: false,
    },
    lng: "fr", // langue par défaut
  });

export default i18n;
