import {
  format,
  formatDistanceToNow,
  isToday,
  isYesterday,
  parseISO,
} from "date-fns";
import { enUS, fr } from "date-fns/locale";
import { useTranslation } from "react-i18next";

/**
 * Get the appropriate locale for date-fns based on current language
 */
export const getDateFnsLocale = (language?: string) => {
  const lang = language || localStorage.getItem("i18nextLng") || "fr";
  return lang.startsWith("fr") ? fr : enUS;
};

/**
 * Hook to get date-fns locale with reactive updates
 */
export const useDateFnsLocale = () => {
  const { i18n } = useTranslation();
  return getDateFnsLocale(i18n.language);
};

/**
 * Format a date for display in calculation history
 * Shows relative time for recent dates, full date for older ones
 */
export const formatCalculationDate = (
  date: Date | string,
  language?: string,
): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;

  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return language?.startsWith("en") ? "Invalid date" : "Date invalide";
  }

  const locale = getDateFnsLocale(language);

  if (isToday(dateObj)) {
    const today = language?.startsWith("en") ? "Today at" : "Aujourd'hui à";
    return `${today} ${format(dateObj, "HH:mm", { locale })}`;
  }

  if (isYesterday(dateObj)) {
    const yesterday = language?.startsWith("en") ? "Yesterday at" : "Hier à";
    return `${yesterday} ${format(dateObj, "HH:mm", { locale })}`;
  }

  // For dates within the last week, show relative time
  const now = new Date();
  const daysDifference = Math.floor(
    (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysDifference <= 7) {
    return formatDistanceToNow(dateObj, {
      addSuffix: true,
      locale,
    });
  }

  // For older dates, show full date
  const atWord = language?.startsWith("en") ? "at" : "à";
  return format(dateObj, `dd/MM/yyyy '${atWord}' HH:mm`, { locale });
};

/**
 * Format a date for detailed view (tooltips, full information)
 */
export const formatDetailedDate = (
  date: Date | string,
  language?: string,
): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;

  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return language?.startsWith("en") ? "Invalid date" : "Date invalide";
  }

  const locale = getDateFnsLocale(language);
  const atWord = language?.startsWith("en") ? "at" : "à";
  return format(dateObj, `EEEE dd MMMM yyyy '${atWord}' HH:mm`, { locale });
};

/**
 * Format a date for compact display (tables, lists)
 */
export const formatCompactDate = (
  date: Date | string,
  language?: string,
): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;

  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return "N/A";
  }

  const locale = getDateFnsLocale(language);

  if (isToday(dateObj)) {
    return format(dateObj, "HH:mm", { locale });
  }

  if (isYesterday(dateObj)) {
    const yesterday = language?.startsWith("en") ? "Yesterday" : "Hier";
    return `${yesterday} ${format(dateObj, "HH:mm", { locale })}`;
  }

  return format(dateObj, "dd/MM HH:mm", { locale });
};

/**
 * Enhanced date formatter that respects current locale
 */
export const formatDateWithLocale = (
  date: Date | string,
  pattern: string = "dd/MM/yyyy HH:mm",
  language?: string,
): string => {
  const dateObj = typeof date === "string" ? parseISO(date) : date;

  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return language?.startsWith("en") ? "Invalid date" : "Date invalide";
  }

  const locale = getDateFnsLocale(language);
  return format(dateObj, pattern, { locale });
};

/**
 * Convert a Date object to ISO string for storage
 */
export const dateToStorageString = (date: Date): string => {
  return date.toISOString();
};

/**
 * Convert an ISO string from storage back to Date object
 */
export const dateFromStorageString = (dateString: string): Date => {
  return parseISO(dateString);
};

/**
 * Generate a unique ID based on current timestamp
 */
export const generateTimestampId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
