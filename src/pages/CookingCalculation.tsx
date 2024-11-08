import { useEffect, useMemo, useState } from "react";
import { ICooking } from "@/interfaces";
import { getTextCookingDuration } from "@/lib/duration";
import { Input } from "@/components/ui/Input.tsx";
import { getCookingTypeList } from "@/store/useCookingList.ts";

type CookingCalculationProps = {
  cookingList: ICooking[];
};
export const CookingCalculation = ({
  cookingList,
}: CookingCalculationProps) => {
  const cookingTypeList = getCookingTypeList();
  const [cookingType, setCookingType] = useState("");
  const [cookingWeight, setCookingWeight] = useState(0);
  const [cookingDuration, setCookingDuration] = useState(0);

  useEffect(() => {
    const cuisson = cookingList.find(
      (cuisson: ICooking) => cuisson.name === cookingType
    );
    if (cuisson) {
      const poidsCuisson = parseFloat(
        cookingWeight.toString().replace(",", ".")
      );
      setCookingDuration(
        () => (poidsCuisson * cuisson.duration) / cuisson.weight
      );
    }
  }, [cookingWeight, cookingList, cookingType]);

  const displayCookingDuration = useMemo(
    () => getTextCookingDuration(cookingDuration),
    [cookingDuration]
  );

  return (
    <>
      <div className="px-8">
        <label
          htmlFor="cooking-type"
          className="w-[20%] inline-block"
        >
          Type de viande:
        </label>
        <select
          className="bg-white border border-gray-300 rounded py-2 px-3 text-base"
          id="cooking-type"
          name="cooking-type"
          onChange={(event) => {
            setCookingType(event.target.value);
          }}
        >
          <option value="">Sélectionner type de viande</option>
          {cookingTypeList.map((cookingType, index) => (
            <option
              value={cookingType}
              key={index}
            >
              {cookingType}
            </option>
          ))}
        </select>
      </div>
      {cookingType != "" && (
        <div className="px-8 my-8">
          <label
            className="inline-block w-[20%]"
            htmlFor="weight"
          >
            Poids de la cuisson:
          </label>
          <Input
            type="number"
            onChange={(event) => {
              const weight = parseFloat(event.target.value.replace(",", "."));
              setCookingWeight(weight);
            }}
          />
        </div>
      )}
      {cookingWeight > 0 && cookingDuration > 0 && (
        <div className="px-8 my-4 p-4 bg-amber-100 border border-amber-300 rounded">
          <span className="font-bold text-lg">
            Le cuisson du {cookingType} prendra {displayCookingDuration}
          </span>
        </div>
      )}
    </>
  );
};
