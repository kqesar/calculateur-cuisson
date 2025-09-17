import { useId } from "react";
import { useTranslation } from "react-i18next";

export const LanguageSelector = () => {
  const { i18n, t } = useTranslation();
  const languageId = useId();

  return (
    <div className="absolute top-2 right-2 z-10 sm:top-4 sm:right-4">
      <label className="sr-only" htmlFor="language-selector">
        {t("language_selector_label", "Choisir la langue")}
      </label>
      <select
        aria-label={t("language_selector_label", "Choisir la langue")}
        className="rounded border border-gray-300 bg-white px-1 py-1 text-xs sm:px-2 sm:py-1 sm:text-sm"
        data-testid="language-selector"
        id={`${languageId}-language-selector`}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        value={i18n.language}
      >
        <option value="fr">FR</option>
        <option value="en">EN</option>
      </select>
    </div>
  );
};
