import { Calculator, ChefHat, History, Plus, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalculationHistory } from "@/components/CalculationHistory.tsx";
import { InformationRow } from "@/components/InformationRow.tsx";
import { TableRowCreationCooking } from "@/components/TableRowCreationCooking.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { ToastNotification } from "@/components/ui/ToastNotification.tsx";
import type { ICalculationHistory, ICooking } from "@/interfaces";
import { getCalculationHistory } from "@/store/calculationHistory.ts";
import { getCookingList } from "@/store/cookingList.ts";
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
    <div className="space-y-6">
      <ToastNotification />
      <div className="text-center space-y-1 py-1">
        <div className="inline-flex items-center justify-center w-11 h-11 bg-blue-600 text-white rounded-xl shadow-xs mb-1">
          <ChefHat aria-hidden="true" className="w-6 h-6" />
        </div>
        <h1
          className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight"
          data-testid="app-title"
        >
          {t("app_title")}
        </h1>
      </div>

      {/* Cooking Settings Card */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-700">
              <Settings aria-hidden="true" className="w-4 h-4" />
            </div>
            <h2
              className="font-bold text-base sm:text-lg text-slate-900 tracking-tight"
              data-testid="cooking-settings-title"
            >
              {t("cooking_settings_title")}
            </h2>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table
            aria-label={t("cooking_settings_title")}
            className="w-full min-w-[540px] table-fixed text-xs sm:text-sm"
            data-testid="cooking-table"
          >
            <thead>
              <tr className="bg-slate-50/90 text-slate-700 border-b border-slate-200 font-semibold">
                <th className="w-[32%] px-4 py-2.5 text-left uppercase tracking-wider text-xs">
                  {t("cooking_settings_headers_type")}
                </th>
                <th className="w-[20%] px-3 py-2.5 text-center uppercase tracking-wider text-xs">
                  {t("cooking_settings_headers_weight")}
                </th>
                <th className="w-[20%] px-3 py-2.5 text-center uppercase tracking-wider text-xs">
                  {t("cooking_settings_headers_duration")}
                </th>
                <th className="w-[28%] px-4 py-2.5 text-right uppercase tracking-wider text-xs">
                  {t("actions_title", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Array.isArray(cookingList) &&
                cookingList.map((cuisson, index) => (
                  <InformationRow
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

        <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex justify-center">
          {!createMode && (
            <Button
              className="text-xs sm:text-sm px-4 py-1.5 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
              data-testid="add-cooking-button"
              onClick={() => setCreateMode(true)}
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              <span>{t("actions_add_cooking")}</span>
            </Button>
          )}
        </div>
      </section>

      {/* Cooking Calculation Card */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600">
            <Calculator aria-hidden="true" className="w-4 h-4" />
          </div>
          <h3
            className="font-bold text-base sm:text-lg text-slate-900 tracking-tight"
            data-testid="cooking-calculation-title"
          >
            {t("cooking_calculation_title")}
          </h3>
        </div>
        <CookingCalculation
          cookingList={cookingList}
          onCalculationSaved={handleHistoryUpdate}
        />
      </section>

      {/* Calculation History Card */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
            <History aria-hidden="true" className="w-4 h-4" />
          </div>
          <h3
            className="font-bold text-base sm:text-lg text-slate-900 tracking-tight"
            data-testid="calculation-history-title"
          >
            {t("history_title")}
          </h3>
        </div>
        <CalculationHistory
          history={calculationHistory}
          onUpdate={handleHistoryUpdate}
        />
      </section>
    </div>
  );
};
