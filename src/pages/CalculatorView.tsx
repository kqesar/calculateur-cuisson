import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { InformationRow } from "@/components/InformationRow.tsx";
import { LanguageSelector } from "@/components/LanguageSelector.tsx";
import { TableRowCreationCooking } from "@/components/TableRowCreationCooking.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { ToastNotification } from "@/components/ui/ToastNotification.tsx";
import type { ICooking } from "@/interfaces";
import { getCookingList } from "@/store/useCookingList.ts";
import { CookingCalculation } from "./CookingCalculation.tsx";

export const CalculatorView = () => {
  const { t } = useTranslation();
  const [createMode, setCreateMode] = useState(false);
  const [cookingList, setCookingList] = useState<ICooking[]>(getCookingList());
  useEffect(() => {
    setCookingList(getCookingList());
  }, []);
  return (
    <>
      <LanguageSelector />
      <ToastNotification />
      <h1
        className="my-8 text-center font-bold text-xl"
        data-testid="app-title"
      >
        {t("app_title")}
      </h1>
      <h2
        className="my-8 ml-8 font-bold text-xl"
        data-testid="cooking-settings-title"
      >
        {t("cooking_settings_title")}
      </h2>
      <div className="overflow-x-auto">
        <table
          aria-label={t("cooking_settings_title")}
          className="mx-auto w-[90%] min-w-[600px]"
          data-testid="cooking-table"
        >
          <thead>
            <tr>
              <th className="p-2 text-center text-sm uppercase underline sm:p-4 sm:text-base">
                {t("cooking_settings_headers_type")}
              </th>
              <th className="p-2 text-center text-sm uppercase underline sm:p-4 sm:text-base">
                {t("cooking_settings_headers_weight")}
              </th>
              <th className="p-2 text-center text-sm uppercase underline sm:p-4 sm:text-base">
                {t("cooking_settings_headers_duration")}
              </th>
              <th className="p-2 text-center text-sm uppercase underline sm:p-4 sm:text-base">
                {t("actions_title", "Actions")}
              </th>
            </tr>
          </thead>
          <tbody>
            {cookingList.map((cuisson, index) => (
              <InformationRow
                className="odd:bg-gray-100 hover:bg-gray-200"
                cuisson={cuisson}
                index={index}
                key={`${cuisson.name}-${cuisson.weight}-${cuisson.duration}`}
                onUpdate={() => {
                  setCookingList([...getCookingList()]);
                }}
              />
            ))}
            {createMode && (
              <TableRowCreationCooking
                onAction={(cuisson: ICooking) => {
                  setCreateMode(false);
                  cookingList.push(cuisson);
                }}
                onCancel={() => setCreateMode(false)}
              />
            )}
          </tbody>
        </table>
      </div>
      <div className="w-[90%] justify-center">
        {!createMode && (
          <Button
            className="mx-auto block rounded-t-none"
            data-testid="add-cooking-button"
            onClick={() => setCreateMode(true)}
          >
            {t("actions_add_cooking")}
          </Button>
        )}
      </div>
      <h3
        className="my-8 px-8 font-bold text-lg"
        data-testid="cooking-calculation-title"
      >
        {t("cooking_calculation_title")}
      </h3>
      <CookingCalculation cookingList={cookingList} />
    </>
  );
};
