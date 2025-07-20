/**
 * Utilitaires pour le formatage du temps dans les timers
 */

/**
 * Formate un nombre de secondes en format HH:MM:SS ou MM:SS
 */
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  }

  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
};

/**
 * Formate un temps de manière plus lisible (ex: "2h 30min", "5min 30s")
 */
export const formatTimeReadable = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const parts: string[] = [];

  if (hours > 0) {
    parts.push(`${hours}h`);
  }

  if (minutes > 0) {
    parts.push(`${minutes}min`);
  }

  if (remainingSeconds > 0 || parts.length === 0) {
    parts.push(`${remainingSeconds}s`);
  }

  return parts.join(" ");
};

/**
 * Formate un temps de manière compacte pour mobile (ex: "2:30", "0:45")
 */
export const formatTimeCompact = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

/**
 * Parse un temps au format MM:SS ou HH:MM:SS vers des secondes
 */
export const parseTimeToSeconds = (timeString: string): number => {
  const parts = timeString.split(":").map(Number);

  if (parts.length === 2) {
    // Format MM:SS
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    // Format HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  return 0;
};

/**
 * Obtient une couleur basée sur le temps restant (pour les indicateurs visuels)
 */
export const getTimeColor = (
  remainingSeconds: number,
  totalSeconds: number,
): string => {
  const percentage = (remainingSeconds / totalSeconds) * 100;

  if (percentage > 50) {
    return "text-green-600"; // Vert pour beaucoup de temps
  } else if (percentage > 20) {
    return "text-orange-500"; // Orange pour temps modéré
  } else if (percentage > 5) {
    return "text-red-500"; // Rouge pour peu de temps
  } else {
    return "text-red-700 animate-pulse"; // Rouge clignotant pour très peu de temps
  }
};

/**
 * Obtient une couleur de fond pour la barre de progression
 */
export const getProgressColor = (
  remainingSeconds: number,
  totalSeconds: number,
): string => {
  const percentage = (remainingSeconds / totalSeconds) * 100;

  if (percentage > 50) {
    return "bg-green-500";
  } else if (percentage > 20) {
    return "bg-orange-500";
  } else {
    return "bg-red-500";
  }
};
