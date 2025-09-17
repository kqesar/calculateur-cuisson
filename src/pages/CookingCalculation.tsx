import { useEffect, useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CookingTimer } from "@/components/CookingTimer.tsx";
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
  onCalculationSaved?: () => void;
};
export const CookingCalculation = ({
  cookingList,
  onCalculationSaved,
}: CookingCalculationProps) => {
  const { t } = useTranslation();
  const cookingTypeList = getCookingTypeList();
  const [cookingType, setCookingType] = useState("");
  const [cookingWeight, setCookingWeight] = useState(0);
  const [cookingDuration, setCookingDuration] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const weightId = useId();
  const cookingTypeId = useId();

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

  const handleSaveCalculation = async () => {
    if (cookingType && cookingWeight > 0 && cookingDuration > 0) {
      setIsSaving(true);

      saveCalculationToHistory(cookingType, cookingWeight, cookingDuration);
      showToast(
        `Calcul sauvegardé: ${cookingType} ${cookingWeight}kg`,
        "success",
      );

      // Déclencher la mise à jour de l'historique
      onCalculationSaved?.();

      // Animation de feedback
      setTimeout(() => setIsSaving(false), 1000);
    }
  };

  const handleStartTimer = () => {
    setShowTimer(true);
    showToast(
      "⏲️ Minuterie créée ! Vous pouvez maintenant la démarrer.",
      "success",
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <FormField
        className="px-2 min-[400px]:px-4 sm:px-8"
        htmlFor="cooking-type"
        label={t("cooking_calculation_meat_type")}
        required
      >
        <AutocompleteSelect
          data-testid="cooking-type-select"
          id={`${cookingTypeId}-cooking-type`}
          onChange={setCookingType}
          options={cookingTypeList}
          placeholder={t("cooking_calculation_select_meat_type")}
          value={cookingType}
        />
      </FormField>

      {cookingType !== "" && (
        <FormField
          className="px-2 min-[400px]:px-4 sm:px-8"
          htmlFor="weight"
          label={t("cooking_calculation_cooking_weight")}
          required
        >
          <Input
            data-testid="cooking-weight-input"
            id={`${weightId}-weight`}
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
        <div className="mx-2 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 p-3 min-[400px]:mx-4 min-[400px]:p-4 sm:mx-8 sm:p-6 shadow-lg">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center flex-1 min-w-0">
              <div className="w-8 h-8 bg-amber-200 rounded-full flex items-center justify-center mr-2 flex-shrink-0 min-[400px]:w-10 min-[400px]:h-10 min-[400px]:mr-3">
                <span className="text-lg min-[400px]:text-xl">⏱️</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-amber-700 mb-1 font-medium uppercase tracking-wide">
                  Temps de cuisson calculé
                </p>
                <p
                  className="font-bold text-amber-900 text-sm sm:text-lg leading-tight"
                  data-testid="cooking-result"
                >
                  {t("cooking_calculation_result", {
                    cookingType,
                    duration: displayCookingDuration,
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <Button
                className={`bg-green-600 hover:bg-green-700 text-white border-0 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-xs px-2 py-1 min-[400px]:px-3 min-[400px]:py-2 sm:text-sm sm:px-4 sm:py-2 flex items-center gap-1 min-[400px]:gap-2 ${
                  isSaving ? "animate-pulse bg-green-500" : ""
                }`}
                data-testid="save-calculation-button"
                disabled={isSaving}
                onClick={handleSaveCalculation}
                size="small"
              >
                <span className="text-sm min-[400px]:text-base">
                  {isSaving ? "✅" : "💾"}
                </span>
                <span className="hidden min-[400px]:inline">
                  {isSaving ? "Sauvegardé!" : t("history_save_calculation")}
                </span>
                <span className="min-[400px]:hidden">
                  {isSaving ? "OK!" : "Sauver"}
                </span>
              </Button>

              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-xs px-2 py-1 min-[400px]:px-3 min-[400px]:py-2 sm:text-sm sm:px-4 sm:py-2 flex items-center gap-1 min-[400px]:gap-2"
                data-testid="start-timer-button"
                onClick={handleStartTimer}
                size="small"
              >
                <span className="text-sm min-[400px]:text-base">⏲️</span>
                <span className="hidden min-[400px]:inline">
                  Créer minuterie
                </span>
                <span className="min-[400px]:hidden">Timer</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Minuterie */}
      {showTimer && (
        <div className="mx-2 min-[400px]:mx-4 sm:mx-8 mt-6">
          <CookingTimer
            cookingType={cookingType}
            durationMinutes={cookingDuration}
            weight={cookingWeight}
          />
        </div>
      )}
    </div>
  );
};
