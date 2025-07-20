import { useTranslation } from "react-i18next";
import {
  formatCalculationDate,
  formatCompactDate,
  formatDetailedDate,
} from "./dateUtils";

/**
 * Hook personnalisé pour formater les dates avec la langue courante
 */
export const useDateFormatter = () => {
  const { i18n } = useTranslation();

  return {
    formatCalculationDate: (date: Date | string) =>
      formatCalculationDate(date, i18n.language),
    formatCompactDate: (date: Date | string) =>
      formatCompactDate(date, i18n.language),
    formatDetailedDate: (date: Date | string) =>
      formatDetailedDate(date, i18n.language),
  };
};
