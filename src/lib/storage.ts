/**
 * Retrieves a value from local storage and parses it as JSON.
 *
 * @template T - The expected type of the parsed value.
 * @param {string} key - The key of the item to retrieve from local storage.
 * @returns {T | null} - The parsed value if it exists and is valid JSON, or `null` if the key does not exist or parsing fails.
 *
 * @throws {SyntaxError} - If the stored data is not valid JSON.
 * @remarks
 * This function logs an error to the console if JSON parsing fails.
 */
export const getFromLocalStorage = <T>(key: string): T | null => {
  const data = localStorage.getItem(key);
  if (!data) return null;

  try {
    return JSON.parse(data) as T;
  } catch (error) {
    console.error(
      `Error getting data from local storage for key "${key}":`,
      error,
    );
    return null;
  }
};

/**
 * Stores a value in the browser's local storage under the specified key.
 *
 * @template T - The type of the value to be stored.
 * @param {string} key - The key under which the value will be stored.
 * @param {T} value - The value to be stored in local storage.
 * @throws Will log an error to the console if storing the data fails.
 */
export const setDataToLocalStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(
      `Error setting data to local storage for key "${key}":`,
      error,
    );
  }
};
