import { useTranslation } from "react-i18next";

export const LanguageSelector = () => {
  const { i18n, t } = useTranslation();

  return (
    <div className="absolute top-4 right-4">
      <label className="sr-only" htmlFor="language-selector">
        {t("language_selector_label", "Choisir la langue")}
      </label>
      <select
        aria-label={t("language_selector_label", "Choisir la langue")}
        className="rounded border border-gray-300 bg-white px-2 py-1 text-sm"
        data-testid="language-selector"
        id="language-selector"
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        value={i18n.language}
      >
        <option value="fr">Français</option>
        <option value="en">English</option>
      </select>
    </div>
  );
};
