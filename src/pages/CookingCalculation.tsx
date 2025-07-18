import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { FormField } from "@/components/ui/FormField.tsx";
import { Input } from "@/components/ui/Input.tsx";
import { showToast } from "@/components/ui/ToastNotification.tsx";
import type { ICooking } from "@/interfaces";
import { getTextCookingDuration } from "@/lib/duration";
import { saveCalculationToHistory } from "@/store/useCalculationHistory.ts";
import { getCookingTypeList } from "@/store/useCookingList.ts";

type CookingCalculationProps = {
  cookingList: ICooking[];
};
export const CookingCalculation = ({
  cookingList,
}: CookingCalculationProps) => {
  const { t } = useTranslation();
  const cookingTypeList = getCookingTypeList();
  const [cookingType, setCookingType] = useState("");
  const [cookingWeight, setCookingWeight] = useState(0);
  const [cookingDuration, setCookingDuration] = useState(0);

  useEffect(() => {
    const cuisson = cookingList.find(
      (cuisson: ICooking) => cuisson.name === cookingType,
    );
    if (cuisson) {
      const poidsCuisson = parseFloat(
        cookingWeight.toString().replace(",", "."),
      );
      setCookingDuration(
        () => (poidsCuisson * cuisson.duration) / cuisson.weight,
      );
    }
  }, [cookingWeight, cookingList, cookingType]);

  const displayCookingDuration = useMemo(
    () => getTextCookingDuration(cookingDuration),
    [cookingDuration],
  );

  const handleSaveCalculation = () => {
    if (cookingType && cookingWeight > 0 && cookingDuration > 0) {
      saveCalculationToHistory(cookingType, cookingWeight, cookingDuration);
      showToast(
        `Calcul sauvegardé: ${cookingType} ${cookingWeight}kg`,
        "success",
      );
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <FormField
        className="px-4 sm:px-8"
        htmlFor="cooking-type"
        label={t("cooking_calculation_meat_type")}
        required
      >
        <AutocompleteSelect
          data-testid="cooking-type-select"
          id="cooking-type"
          onChange={setCookingType}
          options={cookingTypeList}
          placeholder={t("cooking_calculation_select_meat_type")}
          value={cookingType}
        />
      </FormField>

      {cookingType !== "" && (
        <FormField
          className="px-4 sm:px-8"
          htmlFor="weight"
          label={t("cooking_calculation_cooking_weight")}
          required
        >
          <Input
            data-testid="cooking-weight-input"
            id="weight"
            onChange={(event) => {
              const weight = parseFloat(event.target.value.replace(",", "."));
              setCookingWeight(weight);
            }}
            placeholder="Ex: 1.5"
            type="number"
          />
        </FormField>
      )}

      {cookingWeight > 0 && cookingDuration > 0 && (
        <div className="mx-4 rounded-lg border border-amber-300 bg-amber-50 p-3 sm:mx-8 sm:p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="mr-2 text-amber-600">⏱️</span>
              <span
                className="font-semibold text-sm text-amber-800 sm:text-base"
                data-testid="cooking-result"
              >
                {t("cooking_calculation_result", {
                  cookingType,
                  duration: displayCookingDuration,
                })}
              </span>
            </div>
            <Button
              className="ml-3 text-xs px-2 py-1 sm:text-sm sm:px-3 sm:py-2"
              data-testid="save-calculation-button"
              onClick={handleSaveCalculation}
              size="small"
            >
              💾 {t("history_save_calculation")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
