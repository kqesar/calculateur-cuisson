import type { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storageKeys";

/**
 * Retrieves the cooking list from local storage. If no data is found,
 * initializes the storage with an empty array and returns an empty list.
 *
 * @returns {ICooking[]} An array of cooking items retrieved from local storage,
 * or an empty array if no data is found.
 */
export const getCookingList = (): ICooking[] => {
  const cuissons = getFromLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST);

  // Vérifier que cuissons est un tableau valide
  if (cuissons && Array.isArray(cuissons)) {
    return cuissons;
  }

  // Initialiser avec un tableau vide si pas de données ou données invalides
  const defaultCookingList: ICooking[] = [];
  setDataToLocalStorage(STORAGE_KEYS.COOKING_LIST, defaultCookingList);
  return defaultCookingList;
};

/**
 * Retrieves a list of cooking type names from the cooking list.
 *
 * @returns {string[]} An array of cooking type names.
 */
export const getCookingTypeList = (): string[] => {
  const cookingList = getCookingList();
  return cookingList.reduce((all: string[], cuisson) => {
    all.push(cuisson.name);
    return all;
  }, []);
};
