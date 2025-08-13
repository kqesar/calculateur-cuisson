/**
 * Clés de stockage importantes à synchroniser automatiquement
 */
const SYNC_KEYS = ["cuissons", "calculation_history"] as const;
type SyncKey = (typeof SYNC_KEYS)[number];

/**
 * Vérifie si une clé fait partie des clés synchronisées
 */
const isSyncKey = (key: string): key is SyncKey => {
  return SYNC_KEYS.includes(key as SyncKey);
};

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
 * Stores a value in local storage as JSON.
 * Automatically synchronizes important keys to IndexedDB.
 *
 * @template T - The type of the value to be stored.
 * @param {string} key - The key under which the value will be stored.
 * @param {T} value - The value to be stored.
 * @throws Will log an error to the console if storage fails.
 */
export const setDataToLocalStorage = <T>(key: string, value: T): void => {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);

    // Synchronisation automatique vers IndexedDB pour les clés importantes
    if (isSyncKey(key)) {
      // Import dynamique pour éviter les erreurs de module
      import("./storageSync")
        .then(({ syncToIndexedDB }) => {
          syncToIndexedDB(key, value).catch((error: unknown) => {
            console.error(
              `❌ Erreur synchronisation IndexedDB pour "${key}":`,
              error,
            );
          });
        })
        .catch((error: unknown) => {
          console.warn(`⚠️ Module storageSync non disponible:`, error);
        });
    }
  } catch (error) {
    console.error(
      `Error setting data to local storage for key "${key}":`,
      error,
    );
  }
};
