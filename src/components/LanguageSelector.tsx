import { Globe } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";

export const LanguageSelector = () => {
  const { i18n, t } = useTranslation();
  const languageId = useId();

  return (
    <div className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-2xs transition-all duration-200">
      <Globe
        aria-hidden="true"
        className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700 flex-shrink-0"
      />
      <label className="sr-only" htmlFor={`${languageId}-language-selector`}>
        {t("language_selector_label", "Choisir la langue")}
      </label>
      <select
        aria-label={t("language_selector_label", "Choisir la langue")}
        className="rounded-lg bg-transparent text-slate-800 border-0 focus:outline-hidden focus:ring-0 text-xs sm:text-sm font-semibold cursor-pointer py-0 pr-1 [&>option]:bg-white [&>option]:text-slate-800"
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
