import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { DateDisplay } from "@/components/ui/DateDisplay";
import type { ICalculationHistory } from "@/interfaces";
import { getTextCookingDuration } from "@/lib/duration";
import {
  clearCalculationHistory,
  removeCalculationFromHistory,
} from "@/store/useCalculationHistory";
import "./CalculationHistory.css";

interface CalculationHistoryProps {
  history: ICalculationHistory[];
  onUpdate: () => void;
}

export const CalculationHistory = ({
  history,
  onUpdate,
}: CalculationHistoryProps) => {
  const { t } = useTranslation();

  const handleDeleteCalculation = (id: string) => {
    removeCalculationFromHistory(id);
    onUpdate();
  };

  const handleClearHistory = () => {
    clearCalculationHistory();
    onUpdate();
  };

  if (history.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <span className="text-2xl text-gray-400">📊</span>
        </div>
        <p className="text-gray-500 text-sm">{t("history_empty")}</p>
        <p className="text-gray-400 text-xs mt-1">
          Sauvegardez vos calculs pour les retrouver ici
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-sm">📈</span>
          </div>
          <h3 className="font-bold text-lg text-gray-800">
            {t("history_title")}
            <span className="ml-2 bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {history.length}
            </span>
          </h3>
        </div>
        <Button
          className="text-xs"
          data-testid="clear-history-button"
          onClick={handleClearHistory}
          size="small"
          variant="danger"
        >
          🗑️ {t("history_clear_all")}
        </Button>
      </div>

      <div className="grid gap-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {history.map((calculation, index) => (
          <div
            className="group bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-300 transform hover:-translate-y-1"
            data-testid={`history-item-${calculation.id}`}
            key={calculation.id}
            style={{
              animation: "fadeInUp 0.4s ease-out forwards",
              animationDelay: `${index * 50}ms`,
            }}
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">🍖</span>
                  <h4 className="font-semibold text-gray-900 truncate">
                    {calculation.cookingType}
                  </h4>
                  <span className="bg-amber-100 text-amber-800 text-xs font-medium px-2 py-1 rounded-full">
                    {calculation.weight}kg
                  </span>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                  <div className="flex items-center gap-1">
                    <span className="text-orange-500">⏱️</span>
                    <span className="font-medium">
                      {getTextCookingDuration(calculation.duration)}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <span>📅</span>
                  <DateDisplay
                    data-testid={`calculation-date-${calculation.id}`}
                    date={calculation.calculatedAt}
                    format="calculation"
                    showTooltip={true}
                  />
                </div>
              </div>

              <Button
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs px-2 py-1 hover:scale-105"
                data-testid={`delete-calculation-${calculation.id}`}
                onClick={() => handleDeleteCalculation(calculation.id)}
                size="small"
                variant="danger"
              >
                ❌
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
