import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalculationHistory } from "@/components/CalculationHistory.tsx";
import { InformationRow } from "@/components/InformationRow.tsx";
import { LanguageSelector } from "@/components/LanguageSelector.tsx";
import { TableRowCreationCooking } from "@/components/TableRowCreationCooking.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { ToastNotification } from "@/components/ui/ToastNotification.tsx";
import type { ICalculationHistory, ICooking } from "@/interfaces";
import { getCalculationHistory } from "@/store/useCalculationHistory.ts";
import { getCookingList } from "@/store/useCookingList.ts";
import { CookingCalculation } from "./CookingCalculation.tsx";

export const CalculatorView = () => {
  const { t } = useTranslation();
  const [createMode, setCreateMode] = useState(false);
  const [cookingList, setCookingList] = useState<ICooking[]>(getCookingList());
  const [calculationHistory, setCalculationHistory] = useState<
    ICalculationHistory[]
  >(getCalculationHistory());

  useEffect(() => {
    setCookingList(getCookingList());
    setCalculationHistory(getCalculationHistory());
  }, []);

  const handleHistoryUpdate = () => {
    setCalculationHistory(getCalculationHistory());
  };
  return (
    <>
      <LanguageSelector />
      <ToastNotification />
      <h1
        className="my-4 px-2 text-center font-bold text-lg min-[400px]:px-4 sm:my-8 sm:text-xl"
        data-testid="app-title"
      >
        {t("app_title")}
      </h1>
      <h2
        className="my-4 px-2 font-bold text-lg min-[400px]:px-4 sm:my-8 sm:ml-8 sm:text-xl"
        data-testid="cooking-settings-title"
      >
        {t("cooking_settings_title")}
      </h2>
      <div className="w-full px-1 sm:px-4 overflow-x-auto">
        <div className="min-w-full">
          <table
            aria-label={t("cooking_settings_title")}
            className="w-full min-w-[580px] table-fixed"
            data-testid="cooking-table"
          >
            <thead>
              <tr>
                <th className="w-[30%] p-1 text-center text-xs uppercase underline min-[400px]:p-2 sm:p-4 sm:text-base sm:w-[25%]">
                  {t("cooking_settings_headers_type")}
                </th>
                <th className="w-[20%] p-1 text-center text-xs uppercase underline min-[400px]:p-2 sm:p-4 sm:text-base sm:w-[25%]">
                  {t("cooking_settings_headers_weight")}
                </th>
                <th className="w-[20%] p-1 text-center text-xs uppercase underline min-[400px]:p-2 sm:p-4 sm:text-base sm:w-[25%]">
                  {t("cooking_settings_headers_duration")}
                </th>
                <th className="w-[30%] p-1 text-center text-xs uppercase underline min-[400px]:p-2 sm:p-4 sm:text-base sm:w-[25%]">
                  {t("actions_title", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(cookingList) &&
                cookingList.map((cuisson, index) => (
                  <InformationRow
                    className="odd:bg-gray-100 hover:bg-gray-200 border-b border-gray-200"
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
                    const currentList = Array.isArray(cookingList)
                      ? cookingList
                      : [];
                    currentList.push(cuisson);
                    setCookingList([...currentList]);
                  }}
                  onCancel={() => setCreateMode(false)}
                />
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="w-full px-2 sm:px-4 flex justify-center">
        {!createMode && (
          <Button
            className="rounded-t-none text-sm sm:text-base w-full sm:w-auto"
            data-testid="add-cooking-button"
            onClick={() => setCreateMode(true)}
          >
            {t("actions_add_cooking")}
          </Button>
        )}
      </div>
      <h3
        className="my-4 px-4 font-bold text-lg sm:my-8 sm:px-8"
        data-testid="cooking-calculation-title"
      >
        {t("cooking_calculation_title")}
      </h3>
      <CookingCalculation
        cookingList={cookingList}
        onCalculationSaved={handleHistoryUpdate}
      />

      <h3
        className="my-4 px-4 font-bold text-lg sm:my-8 sm:px-8"
        data-testid="calculation-history-title"
      >
        {t("history_title")}
      </h3>
      <div className="mx-4 sm:mx-8">
        <CalculationHistory
          history={calculationHistory}
          onUpdate={handleHistoryUpdate}
        />
      </div>
    </>
  );
};
