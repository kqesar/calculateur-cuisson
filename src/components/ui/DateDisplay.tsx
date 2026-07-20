import type React from "react";
import { useTranslation } from "react-i18next";
import {
  formatCalculationDate,
  formatCompactDate,
  formatDetailedDate,
} from "@/lib/dateUtils";

interface DateDisplayProps {
  date: Date | string;
  format?: "calculation" | "detailed" | "compact";
  showTooltip?: boolean;
  className?: string;
  "data-testid"?: string;
}

/**
 * Composant réutilisable pour afficher des dates formatées avec style soigné
 */
export const DateDisplay: React.FC<DateDisplayProps> = ({
  date,
  format = "calculation",
  showTooltip = true,
  className = "",
  "data-testid": testId,
}) => {
  const { i18n } = useTranslation();
  const lang = i18n.language;

  const getFormattedDate = () => {
    switch (format) {
      case "detailed":
        return formatDetailedDate(date, lang);
      case "compact":
        return formatCompactDate(date, lang);
      default:
        return formatCalculationDate(date, lang);
    }
  };

  const getTooltipText = () => {
    if (!showTooltip || format === "detailed") return undefined;
    return formatDetailedDate(date, lang);
  };

  return (
    <span
      className={`inline-flex items-center font-medium transition-colors ${className}`}
      data-testid={testId}
      title={getTooltipText()}
    >
      {getFormattedDate()}
    </span>
  );
};
