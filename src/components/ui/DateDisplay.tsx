import type React from "react";
import { useDateFormatter } from "@/lib/useDateFormatter";

interface DateDisplayProps {
  date: Date | string;
  format?: "calculation" | "detailed" | "compact";
  showTooltip?: boolean;
  className?: string;
  "data-testid"?: string;
}

/**
 * Composant réutilisable pour afficher des dates formatées
 */
export const DateDisplay: React.FC<DateDisplayProps> = ({
  date,
  format = "calculation",
  showTooltip = true,
  className = "",
  "data-testid": testId,
}) => {
  const { formatCalculationDate, formatDetailedDate, formatCompactDate } =
    useDateFormatter();

  const getFormattedDate = () => {
    switch (format) {
      case "detailed":
        return formatDetailedDate(date);
      case "compact":
        return formatCompactDate(date);
      default:
        return formatCalculationDate(date);
    }
  };

  const getTooltipText = () => {
    if (!showTooltip || format === "detailed") return undefined;
    return formatDetailedDate(date);
  };

  return (
    <span className={className} data-testid={testId} title={getTooltipText()}>
      {getFormattedDate()}
    </span>
  );
};
