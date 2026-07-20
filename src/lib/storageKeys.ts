export const STORAGE_KEYS = {
  CALCULATION_HISTORY: "calculation_history",
  COOKING_LIST: "cuissons",
  QUICK_CALC_SHOW_HELP: "quickCalc_showHelp",
} as const;

export const SYNC_KEYS = [
  STORAGE_KEYS.COOKING_LIST,
  STORAGE_KEYS.CALCULATION_HISTORY,
] as const;

export type SyncKey = (typeof SYNC_KEYS)[number];
