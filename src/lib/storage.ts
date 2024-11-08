/**
 * Retrieves data from local storage.
 * @param key The key of the data to retrieve.
 * @returns The parsed data or null if an error occurs.
 */
export const getFromLocalStorage = <T>(key: string): T => {
  const data = localStorage.getItem(key);
  if (!data) return "" as unknown as T;

  try {
    return JSON.parse(data) as T;
  } catch (error) {
    console.error(
      `Error getting data from local storage for key "${key}":`,
      error
    );
    return "" as unknown as T;
  }
};

/**
 * Sets data to local storage.
 * @param key The key under which to store the data.
 * @param value The data to store.
 */
export const setDataToLocalStorage = <T>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(
      `Error setting data to local storage for key "${key}":`,
      error
    );
  }
};
