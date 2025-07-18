import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import type { ICalculationHistory } from "@/interfaces";
import { getTextCookingDuration } from "@/lib/duration";
import {
  clearCalculationHistory,
  removeCalculationFromHistory,
} from "@/store/useCalculationHistory";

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

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  if (history.length === 0) {
    return (
      <div className="text-center text-gray-500 py-4">
        <p>{t("history_empty")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg text-gray-800">
          {t("history_title")} ({history.length})
        </h3>
        <Button
          data-testid="clear-history-button"
          onClick={handleClearHistory}
          size="small"
          variant="danger"
        >
          {t("history_clear_all")}
        </Button>
      </div>

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {history.map((calculation) => (
          <div
            className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow"
            data-testid={`history-item-${calculation.id}`}
            key={calculation.id}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="font-medium text-gray-900">
                  {calculation.cookingType} - {calculation.weight}kg
                </div>
                <div className="text-sm text-gray-600">
                  Durée: {getTextCookingDuration(calculation.duration)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatDate(calculation.calculatedAt)}
                </div>
              </div>
              <Button
                className="text-xs px-2 py-1"
                data-testid={`delete-calculation-${calculation.id}`}
                onClick={() => handleDeleteCalculation(calculation.id)}
                size="small"
                variant="danger"
              >
                {t("actions_delete")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
