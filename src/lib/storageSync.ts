/**
 * Service de synchronisation bidirectionnelle entre localStorage et IndexedDB
 * Version simplifiée sans dépendances externes
 */

import { logger } from "./logger";
import { SYNC_KEYS, type SyncKey } from "./storageKeys";

/**
 * Interface pour le statut de synchronisation
 */
interface SyncStatus {
  key: string;
  localStorageExists: boolean;
  indexedDBExists: boolean;
  action: "none" | "restored" | "synced" | "error";
  timestamp: number;
}

/**
 * Ouvre ou crée la base de données IndexedDB
 */
const openIndexedDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("calculateur-cuisson-db", 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("storage")) {
        db.createObjectStore("storage", { keyPath: "key" });
      }
    };
  });
};

/**
 * Sauvegarde dans IndexedDB
 */
const saveToIndexedDB = async <T>(key: string, value: T): Promise<boolean> => {
  try {
    const db = await openIndexedDB();
    const transaction = db.transaction(["storage"], "readwrite");
    const store = transaction.objectStore("storage");

    await new Promise<void>((resolve, reject) => {
      const request = store.put({
        key,
        value: {
          data: value,
          metadata: {
            timestamp: Date.now(),
            type: "indexedDB",
            version: "1.0.0",
          },
        },
      });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });

    db.close();
    return true;
  } catch (error) {
    console.warn(
      `Erreur IndexedDB lors de la sauvegarde pour "${key}":`,
      error,
    );
    return false;
  }
};

/**
 * Récupération depuis IndexedDB
 */
const getFromIndexedDB = async <T>(key: string): Promise<T | null> => {
  try {
    const db = await openIndexedDB();
    const transaction = db.transaction(["storage"], "readonly");
    const store = transaction.objectStore("storage");

    const result = await new Promise<IDBRequest["result"]>(
      (resolve, reject) => {
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      },
    );

    db.close();
    return result?.value?.data || null;
  } catch (error) {
    console.warn(
      `Erreur IndexedDB lors de la récupération pour "${key}":`,
      error,
    );
    return null;
  }
};

/**
 * Vérifie si localStorage est vide pour une clé donnée
 */
const isLocalStorageEmpty = (key: string): boolean => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return true;
    }

    const data = localStorage.getItem(key);
    if (!data) return true;

    const parsed = JSON.parse(data);
    return !parsed || (Array.isArray(parsed) && parsed.length === 0);
  } catch (error) {
    console.warn(`Erreur vérification localStorage pour "${key}":`, error);
    return true;
  }
};

/**
 * Synchronise une clé spécifique vers IndexedDB
 */
export const syncToIndexedDB = async <T>(
  key: SyncKey,
  value: T,
): Promise<boolean> => {
  logger.log(`🔄 Synchronisation "${key}" vers IndexedDB...`);
  const success = await saveToIndexedDB(key, value);
  if (success) {
    logger.log(`✅ Synchronisation réussie pour "${key}"`);
  }
  return success;
};

/**
 * Restaure les données depuis IndexedDB vers localStorage pour une clé
 */
const restoreFromIndexedDB = async (key: SyncKey): Promise<SyncStatus> => {
  const status: SyncStatus = {
    action: "none",
    indexedDBExists: false,
    key,
    localStorageExists: !isLocalStorageEmpty(key),
    timestamp: Date.now(),
  };

  try {
    // Vérifier si IndexedDB contient des données
    const indexedDBData = await getFromIndexedDB(key);
    status.indexedDBExists =
      indexedDBData !== null && indexedDBData !== undefined;

    if (!status.indexedDBExists) {
      logger.log(`📭 Pas de données IndexedDB pour "${key}"`);
      return status;
    }

    if (status.localStorageExists) {
      logger.log(
        `📦 localStorage déjà rempli pour "${key}", pas de restauration`,
      );
      return status;
    }

    // Restauration nécessaire : localStorage vide mais IndexedDB plein
    logger.log(`🔄 Restauration depuis IndexedDB pour "${key}"`);

    if (window?.localStorage) {
      localStorage.setItem(key, JSON.stringify(indexedDBData));
      status.action = "restored";
      logger.log(`✅ Restauration réussie pour "${key}"`);
    }
  } catch (error) {
    console.error(`❌ Erreur restauration pour "${key}":`, error);
    status.action = "error";
  }

  return status;
};

/**
 * Initialise la synchronisation au démarrage de l'application
 */
export const initializeStorageSync = async (): Promise<SyncStatus[]> => {
  logger.log("🔄 Initialisation synchronisation stockage...");

  const results: SyncStatus[] = [];

  for (const key of SYNC_KEYS) {
    logger.log(`📊 Vérification "${key}"...`);

    // D'abord essayer de restaurer depuis IndexedDB
    const restoreStatus = await restoreFromIndexedDB(key);
    results.push(restoreStatus);
  }

  logger.log("✅ Synchronisation stockage terminée:", results);
  return results;
};
