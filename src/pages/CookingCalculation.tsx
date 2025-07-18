import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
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
        <label className="inline-block w-[20%]" htmlFor="cooking-type">
          {t("cooking_calculation_meat_type")}
        </label>
        <select
          className="rounded border border-gray-300 bg-white px-3 py-2 text-base"
          id="cooking-type"
          name="cooking-type"
          onChange={(event) => {
            setCookingType(event.target.value);
          }}
        >
          <option value="">{t("cooking_calculation_select_meat_type")}</option>
          {cookingTypeList.map((cookingType) => (
            <option key={cookingType} value={cookingType}>
              {cookingType}
            </option>
          ))}
        </select>
      </div>
      {cookingType !== "" && (
        <div className="my-8 px-8">
          <label className="inline-block w-[20%]" htmlFor="weight">
            {t("cooking_calculation_cooking_weight")}
          </label>
          <Input
            id="weight"
            onChange={(event) => {
              const weight = parseFloat(event.target.value.replace(",", "."));
              setCookingWeight(weight);
            }}
            type="number"
          />
        </div>
      )}
      {cookingWeight > 0 && cookingDuration > 0 && (
        <div className="my-4 rounded border border-amber-300 bg-amber-100 p-4 px-8">
          <span className="font-bold text-lg">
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
