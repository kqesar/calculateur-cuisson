/**
 * Get the appropriate locale code for date handling based on current language
 */
export const getDateFnsLocale = (language?: string) => {
  let lang = language;
  if (!lang && typeof window !== "undefined" && window.localStorage) {
    lang = localStorage.getItem("i18nextLng") || "fr";
  }
  lang = lang || "fr";
  const code = lang.startsWith("fr") ? "fr" : "en-US";
  return { code };
};

const pad = (num: number): string => num.toString().padStart(2, "0");

const parseDateStringOrObject = (date: Date | string): Date | null => {
  if (typeof date === "string") {
    // Handle ISO or custom date strings
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }
    return parsed;
  }
  if (date instanceof Date && !Number.isNaN(date.getTime())) {
    return date;
  }
  return null;
};

const checkIsToday = (date: Date): boolean => {
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
};

const checkIsYesterday = (date: Date): boolean => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
};

/**
 * Format a date for display in calculation history
 * Shows relative time for recent dates, full date for older ones
 */
export const formatCalculationDate = (
  date: Date | string,
  language?: string,
): string => {
  const dateObj = parseDateStringOrObject(date);
  if (!dateObj) {
    return language?.startsWith("en") ? "Invalid date" : "Date invalide";
  }

  const localeInfo = getDateFnsLocale(language);
  const isEn = localeInfo.code === "en-US";
  const timeStr = `${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;

  if (checkIsToday(dateObj)) {
    const todayPrefix = isEn ? "Today at" : "Aujourd'hui à";
    return `${todayPrefix} ${timeStr}`;
  }

  if (checkIsYesterday(dateObj)) {
    const yesterdayPrefix = isEn ? "Yesterday at" : "Hier à";
    return `${yesterdayPrefix} ${timeStr}`;
  }

  const now = new Date();
  const daysDifference = Math.floor(
    (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysDifference <= 7 && daysDifference > 0) {
    try {
      const rtf = new Intl.RelativeTimeFormat(isEn ? "en" : "fr", {
        numeric: "always",
      });
      return rtf.format(-daysDifference, "day");
    } catch {
      return isEn
        ? `${daysDifference} days ago`
        : `il y a ${daysDifference} jours`;
    }
  }

  const atWord = isEn ? "at" : "à";
  const dateStr = `${pad(dateObj.getDate())}/${pad(dateObj.getMonth() + 1)}/${dateObj.getFullYear()}`;
  return `${dateStr} ${atWord} ${timeStr}`;
};

/**
 * Format a date for detailed view (tooltips, full information)
 */
export const formatDetailedDate = (
  date: Date | string,
  language?: string,
): string => {
  const dateObj = parseDateStringOrObject(date);
  if (!dateObj) {
    return language?.startsWith("en") ? "Invalid date" : "Date invalide";
  }

  const localeInfo = getDateFnsLocale(language);
  const isEn = localeInfo.code === "en-US";
  const timeStr = `${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
  const atWord = isEn ? "at" : "à";

  try {
    const dateFormatted = new Intl.DateTimeFormat(isEn ? "en-GB" : "fr-FR", {
      day: "2-digit",
      month: "long",
      weekday: "long",
      year: "numeric",
    })
      .format(dateObj)
      .replace(/,/g, "");
    return `${dateFormatted} ${atWord} ${timeStr}`;
  } catch {
    const dateStr = `${pad(dateObj.getDate())}/${pad(dateObj.getMonth() + 1)}/${dateObj.getFullYear()}`;
    return `${dateStr} ${atWord} ${timeStr}`;
  }
};

/**
 * Format a date for compact display (tables, lists)
 */
export const formatCompactDate = (
  date: Date | string,
  language?: string,
): string => {
  const dateObj = parseDateStringOrObject(date);
  if (!dateObj) {
    return "N/A";
  }

  const localeInfo = getDateFnsLocale(language);
  const isEn = localeInfo.code === "en-US";
  const timeStr = `${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;

  if (checkIsToday(dateObj)) {
    return timeStr;
  }

  if (checkIsYesterday(dateObj)) {
    const yesterdayPrefix = isEn ? "Yesterday" : "Hier";
    return `${yesterdayPrefix} ${timeStr}`;
  }

  return `${pad(dateObj.getDate())}/${pad(dateObj.getMonth() + 1)} ${timeStr}`;
};

/**
 * Convert a Date object to ISO string for storage
 */
export const dateToStorageString = (date: Date): string => {
  return date.toISOString();
};

/**
 * Generate a unique ID based on current timestamp
 */
export const generateTimestampId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
