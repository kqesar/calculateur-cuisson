/**
 * Utilitaire de log sécurisé pour le développement
 * N'affiche les messages console.log qu'en mode développement (import.meta.env.DEV)
 */
export const logger = {
  debug: (...args: unknown[]): void => {
    if (import.meta.env.DEV) {
      console.debug(...args);
    }
  },
  error: (...args: unknown[]): void => {
    console.error(...args);
  },
  info: (...args: unknown[]): void => {
    if (import.meta.env.DEV) {
      console.info(...args);
    }
  },
  log: (...args: unknown[]): void => {
    if (import.meta.env.DEV) {
      console.log(...args);
    }
  },
  warn: (...args: unknown[]): void => {
    // Les avertissements et erreurs restent visibles par défaut, sauf configuration contraire
    console.warn(...args);
  },
};
