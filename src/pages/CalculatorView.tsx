import { CookingCalculation } from "./CookingCalculation.tsx";
import { useEffect, useState } from "react";
import { InformationRow } from "@/components/InformationRow.tsx";
import { TableRowCreationCooking } from "@/components/TableRowCreationCooking.tsx";
import { getCookingList } from "@/store/useCookingList.ts";
import { ICooking } from "@/interfaces";
import { Button } from "@/components/ui/Button.tsx";
import { ToastNotification } from "@/components/ui/ToastNotification.tsx";

export const CalculatorView = () => {
  const [createMode, setCreateMode] = useState(false);
  const [cookingList, setCookingList] = useState<ICooking[]>(getCookingList());
  useEffect(() => {
    setCookingList(getCookingList());
  }, []);
  return (
    <>
      <ToastNotification />
      <h1 className="text-center my-8 font-bold text-xl">
        Calculateur cuisson
      </h1>
      <h2 className="ml-8 my-8 font-bold text-xl">
        Paramétrage type de viande
      </h2>
      <table className="w-[90%] mx-auto">
        <thead>
          <tr>
            <th className="text-center p-4 uppercase underline">
              Type de cuisson
            </th>
            <th className="text-center p-4 uppercase underline">Poids (kg)</th>
            <th className="text-center p-4 uppercase underline">
              Durée (minutes)
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {cookingList.map((cuisson, index) => (
            <InformationRow
              cuisson={cuisson}
              className="odd:bg-gray-100 hover:bg-gray-200"
              index={index}
              onUpdate={() => {
                setCookingList([...getCookingList()]);
              }}
              key={index}
            />
          ))}
          {createMode && (
            <TableRowCreationCooking
              onCancel={() => setCreateMode(false)}
              onAction={(cuisson: ICooking) => {
                setCreateMode(false);
                cookingList.push(cuisson);
              }}
            />
          )}
        </tbody>
      </table>
      <div className="w-[90%] justify-center">
        {!createMode && (
          <Button
            className="rounded-t-none mx-auto block"
            onClick={() => setCreateMode(true)}
          >
            Ajout cuisson
          </Button>
        )}
      </div>
      <h3 className="px-8 my-8 font-bold text-lg">Calcul de la cuisson</h3>
      <CookingCalculation cookingList={cookingList} />
    </>
  );
};
