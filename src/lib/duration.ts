/**
 * Converts a cooking duration in minutes into a formatted string representation.
 *
 * @param duration - The cooking duration in minutes. If the value is not a number, an empty string is returned.
 * @returns A formatted string representing the duration in hours and minutes (e.g., "1 h 30 (90 minutes)").
 */
export const getTextCookingDuration = (duration: number) => {
  if (Number.isNaN(duration)) {
    return "";
  }
  const heure = Math.floor(duration / 60);
  const minutes = Math.floor(duration - heure * 60);
  return `${heure} h ${minutes} (${Math.floor(duration)} minutes)`;
};
