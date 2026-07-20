import type { ICalculationHistory } from "@/interfaces";
import { dateToStorageString, generateTimestampId } from "@/lib/dateUtils";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storageKeys";

const HISTORY_STORAGE_KEY = STORAGE_KEYS.CALCULATION_HISTORY;

/**
 * Retrieves the calculation history from local storage.
 * @returns {ICalculationHistory[]} An array of calculation history items.
 */
export const getCalculationHistory = (): ICalculationHistory[] => {
  const history =
    getFromLocalStorage<ICalculationHistory[]>(HISTORY_STORAGE_KEY);
  return history || [];
};

/**
 * Saves a new calculation to the history.
 * @param calculation - The calculation data to save
 */
export const saveCalculationToHistory = (
  cookingType: string,
  weight: number,
  duration: number,
): void => {
  const history = getCalculationHistory();
  const newCalculation: ICalculationHistory = {
    calculatedAt: dateToStorageString(new Date()),
    cookingType,
    duration,
    id: generateTimestampId(),
    weight,
  };

  // Add to beginning of array (most recent first)
  const updatedHistory = [newCalculation, ...history];

  // Keep only last 50 calculations to prevent storage bloat
  const limitedHistory = updatedHistory.slice(0, 50);

  setDataToLocalStorage(HISTORY_STORAGE_KEY, limitedHistory);
};

/**
 * Removes a calculation from history by ID.
 * @param id - The ID of the calculation to remove
 */
export const removeCalculationFromHistory = (id: string): void => {
  const history = getCalculationHistory();
  const filteredHistory = history.filter((calc) => calc.id !== id);
  setDataToLocalStorage(HISTORY_STORAGE_KEY, filteredHistory);
};

/**
 * Clears all calculation history.
 */
export const clearCalculationHistory = (): void => {
  setDataToLocalStorage(HISTORY_STORAGE_KEY, []);
};

/**
 * Removes multiple calculations from history by their IDs.
 * @param ids - Array of calculation IDs to remove
 */
export const removeMultipleCalculationsFromHistory = (ids: string[]): void => {
  const history = getCalculationHistory();
  const filteredHistory = history.filter((calc) => !ids.includes(calc.id));
  setDataToLocalStorage(HISTORY_STORAGE_KEY, filteredHistory);
};
