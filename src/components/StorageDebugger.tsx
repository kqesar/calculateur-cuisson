import { useCallback, useEffect, useState } from "react";

interface StorageStatus {
  isInitialized: boolean;
  localStorageAvailable: boolean;
  sessionStorageAvailable: boolean;
  indexedDBAvailable: boolean;
  dataIntegrity: {
    calculations: boolean;
    cookingList: boolean;
  };
}

/**
 * Composant de débogage pour afficher l'état du système de stockage.
 * Utile pour diagnostiquer les problèmes de persistance des données,
 * particulièrement sur iPad/Safari.
 */
export const StorageDebugger = () => {
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const refreshStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      // Version simplifiée du statut de stockage
      const newStatus: StorageStatus = {
        dataIntegrity: {
          calculations: !!localStorage.getItem("calculation_history"),
          cookingList: !!localStorage.getItem("cuissons"),
        },
        indexedDBAvailable: typeof indexedDB !== "undefined",
        isInitialized: true,
        localStorageAvailable: typeof Storage !== "undefined",
        sessionStorageAvailable: typeof Storage !== "undefined",
      };
      setStatus(newStatus);
    } catch (error) {
      console.error("Erreur lors de la récupération du statut:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const forceSync = async () => {
    setIsLoading(true);
    try {
      const { forceSyncAll } = await import("@/lib/storageSync");
      await forceSyncAll();
      await refreshStatus();
    } catch (error) {
      console.error("Erreur lors de la synchronisation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const forceSyncToIndexedDB = async () => {
    setIsLoading(true);
    try {
      // Importer dynamiquement pour éviter l'erreur de module
      const { forceSyncAll } = await import("@/lib/storageSync");
      const results = await forceSyncAll();
      console.log("🔄 Synchronisation forcée vers IndexedDB:", results);
      await refreshStatus();
    } catch (error) {
      console.error("Erreur synchronisation vers IndexedDB:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkSyncStatus = async () => {
    try {
      const { getSyncStatus } = await import("@/lib/storageSync");
      const syncStatus = await getSyncStatus();
      console.log("📊 Statut synchronisation:", syncStatus);

      syncStatus.forEach((status) => {
        console.log(`🔍 "${status.key}":`, {
          indexedDB: status.indexedDBExists ? "✅" : "❌",
          localStorage: status.localStorageExists ? "✅" : "❌",
        });
      });
    } catch (error) {
      console.error("Erreur vérification sync:", error);
    }
  };

  useEffect(() => {
    if (isVisible) {
      refreshStatus();
    }
  }, [isVisible, refreshStatus]);

  if (!isVisible) {
    return (
      <button
        aria-label="Ouvrir le débogueur de stockage"
        className="fixed bottom-2 right-2 sm:bottom-4 sm:right-4 bg-gray-800 text-white px-2 py-1 sm:px-3 sm:py-2 rounded-lg text-xs opacity-70 hover:opacity-100 transition-opacity touch-target z-40"
        data-testid="storage-debugger-open-button"
        onClick={() => setIsVisible(true)}
        type="button"
      >
        <span className="sm:hidden">🐛</span>
        <span className="hidden sm:inline">🐛📊 Debug</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 sm:inset-4 bg-white sm:border sm:border-gray-300 sm:rounded-lg shadow-lg z-50 overflow-auto"
      data-testid="storage-debugger-modal"
    >
      {/* Header adaptatif */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-3 sm:p-4 flex justify-between items-center">
        <h3 className="font-bold text-base sm:text-lg">
          <span className="sm:hidden">🐛 Debug</span>
          <span className="hidden sm:inline">🐛🔍 Débogueur de Stockage</span>
        </h3>
        <button
          aria-label="Fermer le débogueur"
          className="text-gray-500 hover:text-gray-700 p-2 -m-2 touch-target"
          data-testid="storage-debugger-close-button"
          onClick={() => setIsVisible(false)}
          type="button"
        >
          ✕
        </button>
      </div>

      <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        {/* Statut général - Mobile optimisé */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <h4 className="font-semibold mb-2 text-sm sm:text-base">📊 Statut</h4>
          {status ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
              <div className="flex items-center">
                <span
                  className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full mr-2 ${status.isInitialized ? "bg-green-500" : "bg-red-500"}`}
                ></span>
                <span className="truncate">
                  Init: {status.isInitialized ? "OK" : "KO"}
                </span>
              </div>
              <div className="flex items-center">
                <span
                  className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full mr-2 ${status.localStorageAvailable ? "bg-green-500" : "bg-red-500"}`}
                ></span>
                <span className="truncate">
                  Local: {status.localStorageAvailable ? "OK" : "KO"}
                </span>
              </div>
              <div className="flex items-center">
                <span
                  className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full mr-2 ${status.sessionStorageAvailable ? "bg-green-500" : "bg-red-500"}`}
                ></span>
                <span className="truncate">
                  Session: {status.sessionStorageAvailable ? "OK" : "KO"}
                </span>
              </div>
              <div className="flex items-center">
                <span
                  className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full mr-2 ${status.indexedDBAvailable ? "bg-green-500" : "bg-red-500"}`}
                ></span>
                <span className="truncate">
                  IndexedDB: {status.indexedDBAvailable ? "OK" : "KO"}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Chargement...</p>
          )}
        </div>

        {/* Intégrité des données - Compact mobile */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <h4 className="font-semibold mb-2 text-sm sm:text-base">
            🔒 Données
          </h4>
          {status ? (
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span>Calculs:</span>
                <span
                  className={`px-2 py-1 rounded text-xs ${status.dataIntegrity.calculations ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                >
                  {status.dataIntegrity.calculations ? "OK" : "Attention"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Cuisson:</span>
                <span
                  className={`px-2 py-1 rounded text-xs ${status.dataIntegrity.cookingList ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                >
                  {status.dataIntegrity.cookingList ? "OK" : "Attention"}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Vérification...</p>
          )}
        </div>

        {/* Informations du navigateur - Collapsible sur mobile */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <h4 className="font-semibold mb-2 text-sm sm:text-base">
            🌐 Système
          </h4>
          <div className="text-xs sm:text-sm space-y-1">
            <p className="hidden sm:block">
              <strong>User Agent:</strong>{" "}
              <span className="text-xs break-all">{navigator.userAgent}</span>
            </p>
            <p>
              <strong>Plateforme:</strong> {navigator.platform}
            </p>
            {typeof navigator.storage?.estimate === "function" && (
              <StorageQuota />
            )}
          </div>
        </div>

        {/* Actions - Mobile optimisé avec icônes */}
        <div className="flex gap-2 flex-col sm:flex-row">
          <button
            className="bg-blue-600 text-white px-3 py-2 sm:px-4 rounded text-sm hover:bg-blue-700 disabled:opacity-50 touch-target flex items-center justify-center gap-2"
            data-testid="storage-debugger-refresh-button"
            disabled={isLoading}
            onClick={refreshStatus}
            type="button"
          >
            <span>{isLoading ? "⏳" : "🔄"}</span>
            <span className="hidden sm:inline">Actualiser</span>
          </button>
          <button
            className="bg-green-600 text-white px-3 py-2 sm:px-4 rounded text-sm hover:bg-green-700 disabled:opacity-50 touch-target flex items-center justify-center gap-2"
            data-testid="storage-debugger-sync-button"
            disabled={isLoading}
            onClick={forceSync}
            type="button"
          >
            <span>{isLoading ? "⏳" : "💾"}</span>
            <span className="hidden sm:inline">Synchroniser</span>
          </button>
          <button
            className="bg-purple-600 text-white px-3 py-2 sm:px-4 rounded text-sm hover:bg-purple-700 disabled:opacity-50 touch-target flex items-center justify-center gap-2"
            data-testid="storage-debugger-sync-indexeddb-button"
            disabled={isLoading}
            onClick={forceSyncToIndexedDB}
            type="button"
          >
            <span>{isLoading ? "⏳" : "🔄"}</span>
            <span className="hidden sm:inline">Sync IndexedDB</span>
          </button>
          <button
            className="bg-orange-600 text-white px-3 py-2 sm:px-4 rounded text-sm hover:bg-orange-700 disabled:opacity-50 touch-target flex items-center justify-center gap-2"
            data-testid="storage-debugger-check-sync-button"
            disabled={isLoading}
            onClick={checkSyncStatus}
            type="button"
          >
            <span>📊</span>
            <span className="hidden sm:inline">Check Sync</span>
          </button>
        </div>

        {/* Note pour développeurs - Mobile adapté */}
        <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-xs sm:text-sm">
          <p>
            <strong>📝 Note:</strong>
            <span className="sm:hidden block mt-1">
              Outil de debug pour iPad/Safari. Le stockage robuste utilise
              IndexedDB comme backup.
            </span>
            <span className="hidden sm:inline">
              Ce composant n'est visible qu'en développement. Sur iPad/Safari,
              les données peuvent être effacées automatiquement quand beaucoup
              d'onglets sont ouverts. Le système de stockage robuste utilise
              IndexedDB comme fallback.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * Composant pour afficher les informations de quota de stockage
 */
const StorageQuota = () => {
  const [quota, setQuota] = useState<{ usage: number; quota: number } | null>(
    null,
  );

  useEffect(() => {
    if (navigator.storage?.estimate) {
      navigator.storage
        .estimate()
        .then((estimate) => {
          setQuota({
            quota: estimate.quota || 0,
            usage: estimate.usage || 0,
          });
        })
        .catch(() => {
          // Ignore silencieusement
        });
    }
  }, []);

  if (!quota) return null;

  const usagePercent = quota.quota > 0 ? (quota.usage / quota.quota) * 100 : 0;
  const usageMB = Math.round((quota.usage / (1024 * 1024)) * 100) / 100;
  const quotaMB = Math.round((quota.quota / (1024 * 1024)) * 100) / 100;

  return (
    <div className="mt-2">
      <p>
        <strong>Stockage utilisé:</strong> {usageMB} MB / {quotaMB} MB (
        {usagePercent.toFixed(1)}%)
      </p>
      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
        <div
          className="bg-blue-600 h-2 rounded-full"
          style={{ width: `${Math.min(usagePercent, 100)}%` }}
        ></div>
      </div>
    </div>
  );
};
