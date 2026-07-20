import { Check, Clock, Save, Sparkles, Timer } from "lucide-react";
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
import { saveCalculationToHistory } from "@/store/calculationHistory.ts";
import { getCookingTypeList } from "@/store/cookingList.ts";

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
      (cuissonItem: ICooking) => cuissonItem.name === cookingType,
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

      onCalculationSaved?.();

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
    <div className="space-y-4">
      <FormField
        className="px-1 sm:px-2"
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
        <div>
          <FormField
            className="px-1 sm:px-2"
            htmlFor="weight"
            label={t("cooking_calculation_cooking_weight")}
            required
          >
            <Input
              data-testid="cooking-weight-input"
              id={`${weightId}-weight`}
              onChange={(event) => {
                const weight = parseFloat(event.target.value.replace(",", "."));
                setCookingWeight(Number.isNaN(weight) ? 0 : weight);
              }}
              placeholder="Ex: 1.5"
              type="number"
            />
          </FormField>
        </div>
      )}

      {cookingWeight > 0 && cookingDuration > 0 && (
        <div className="mt-3 rounded-xl border border-amber-300/80 bg-amber-50/70 p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center flex-1 min-w-0">
              <div className="w-9 h-9 bg-amber-500 text-white rounded-xl flex items-center justify-center mr-3 flex-shrink-0 shadow-xs">
                <Clock aria-hidden="true" className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 text-[11px] text-amber-800 font-bold uppercase tracking-wider mb-0.5">
                  <Sparkles
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-amber-600"
                  />
                  <span>Temps de cuisson calculé</span>
                </div>
                <p
                  className="font-bold text-slate-900 text-base sm:text-lg leading-tight"
                  data-testid="cooking-result"
                >
                  {t("cooking_calculation_result", {
                    cookingType,
                    duration: displayCookingDuration,
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end flex-wrap gap-2 w-full sm:w-auto">
              <Button
                className={`bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 sm:text-sm sm:px-3.5 sm:py-2 rounded-xl font-semibold inline-flex items-center gap-1.5 shadow-xs ${
                  isSaving ? "bg-emerald-500" : ""
                }`}
                data-testid="save-calculation-button"
                disabled={isSaving}
                onClick={handleSaveCalculation}
                size="small"
              >
                {isSaving ? (
                  <Check aria-hidden="true" className="w-4 h-4" />
                ) : (
                  <Save aria-hidden="true" className="w-4 h-4" />
                )}
                <span>
                  {isSaving ? "Sauvegardé!" : t("history_save_calculation")}
                </span>
              </Button>

              <Button
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 py-1.5 sm:text-sm sm:px-3.5 sm:py-2 rounded-xl font-semibold inline-flex items-center gap-1.5 shadow-xs"
                data-testid="start-timer-button"
                onClick={handleStartTimer}
                size="small"
              >
                <Timer aria-hidden="true" className="w-4 h-4" />
                <span>Créer minuterie</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Minuterie */}
      {showTimer && (
        <div className="mt-4">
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
