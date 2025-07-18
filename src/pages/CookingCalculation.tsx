import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect.tsx";
import { FormField } from "@/components/ui/FormField.tsx";
import { Input } from "@/components/ui/Input.tsx";
import type { ICooking } from "@/interfaces";
import { getTextCookingDuration } from "@/lib/duration";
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

  return (
    <>
      <div className="px-8">
        <FormField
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
      </div>
      {cookingType !== "" && (
        <div className="my-8 px-8">
          <FormField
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
              type="number"
            />
          </FormField>
        </div>
      )}
      {cookingWeight > 0 && cookingDuration > 0 && (
        <div className="my-4 rounded border border-amber-300 bg-amber-100 p-4 px-8">
          <span className="font-bold text-lg" data-testid="cooking-result">
            {t("cooking_calculation_result", {
              cookingType,
              duration: displayCookingDuration,
            })}
          </span>
        </div>
      )}
    </>
  );
};
