import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { DateDisplay } from "@/components/ui/DateDisplay";
import { showToast } from "@/components/ui/ToastNotification";
import type { ICalculationHistory } from "@/interfaces";
import { getTextCookingDuration } from "@/lib/duration";
import {
  clearCalculationHistory,
  removeCalculationFromHistory,
  removeMultipleCalculationsFromHistory,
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
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const handleDeleteCalculation = (id: string) => {
    removeCalculationFromHistory(id);
    showToast(t("messages_cooking_deleted", { name: "Calcul" }), "success");
    onUpdate();
  };

  const handleClearHistory = () => {
    clearCalculationHistory();
    showToast(t("history_clear_all"), "success");
    onUpdate();
  };

  const handleToggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedItems([]);
  };

  const handleSelectItem = (id: string) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    setSelectedItems(history.map((calc) => calc.id));
  };

  const handleSelectNone = () => {
    setSelectedItems([]);
  };

  const handleDeleteSelected = () => {
    if (selectedItems.length > 0) {
      removeMultipleCalculationsFromHistory(selectedItems);
      showToast(
        t("messages_calculations_deleted", { count: selectedItems.length }),
        "success",
      );
      setSelectedItems([]);
      setSelectionMode(false);
      onUpdate();
    }
  };

  const allSelected =
    selectedItems.length === history.length && history.length > 0;
  const someSelected = selectedItems.length > 0;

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

        <div className="flex items-center gap-1 flex-wrap">
          {!selectionMode ? (
            <>
              <Button
                className="text-xs hidden min-[400px]:inline-flex bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 px-2 py-1"
                data-testid="selection-mode-button"
                onClick={handleToggleSelectionMode}
                size="small"
              >
                ☑️ <span className="ml-1">{t("history_select_mode")}</span>
              </Button>
              <Button
                className="text-xs px-2 py-1"
                data-testid="clear-history-button"
                onClick={handleClearHistory}
                size="small"
                variant="danger"
              >
                🗑️{" "}
                <span className="hidden min-[400px]:inline">
                  {t("history_clear_all")}
                </span>
                <span className="min-[400px]:hidden">Vider</span>
              </Button>
            </>
          ) : (
            <>
              <div
                className="text-xs text-gray-600 px-1 py-1 bg-blue-50 rounded whitespace-nowrap"
                data-testid="selection-counter"
              >
                {selectedItems.length}
              </div>

              <Button
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 px-2 py-1"
                data-testid="select-all-button"
                onClick={allSelected ? handleSelectNone : handleSelectAll}
                size="small"
              >
                {allSelected ? "☐" : "☑️"}
                <span className="hidden min-[400px]:inline ml-1">
                  {allSelected
                    ? t("actions_select_none")
                    : t("actions_select_all")}
                </span>
              </Button>

              <Button
                className="text-xs px-2 py-1"
                data-testid="delete-selected-button"
                disabled={!someSelected}
                onClick={handleDeleteSelected}
                size="small"
                variant="danger"
              >
                🗑️{" "}
                <span className="hidden min-[400px]:inline">
                  {t("history_delete_selected_count", {
                    count: selectedItems.length,
                  })}
                </span>
                <span className="min-[400px]:hidden">Suppr.</span>
              </Button>

              <Button
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 px-2 py-1"
                data-testid="cancel-selection-button"
                onClick={handleToggleSelectionMode}
                size="small"
              >
                ✕{" "}
                <span className="hidden min-[400px]:inline">
                  {t("actions_cancel")}
                </span>
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {/* Bouton mobile pour activer le mode sélection */}
        {!selectionMode && history.length > 0 && (
          <div className="min-[400px]:hidden mb-2">
            <Button
              className="w-full text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 py-2"
              data-testid="mobile-selection-mode-button"
              onClick={handleToggleSelectionMode}
              size="small"
            >
              ☑️ {t("history_select_mode")}
            </Button>
          </div>
        )}

        {history.map((calculation, index) => (
          <div
            className={`group bg-gradient-to-r from-white to-gray-50 border rounded-xl p-3 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${
              selectedItems.includes(calculation.id)
                ? "border-blue-400 bg-blue-50"
                : "border-gray-200 hover:border-blue-200"
            } ${selectionMode ? "cursor-pointer" : ""}`}
            data-testid={`history-item-${calculation.id}`}
            key={calculation.id}
            style={{
              animation: "fadeInUp 0.4s ease-out forwards",
              animationDelay: `${index * 50}ms`,
            }}
          >
            {selectionMode ? (
              <button
                className="w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset rounded-lg"
                onClick={() => handleSelectItem(calculation.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectItem(calculation.id);
                  }
                }}
                type="button"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-shrink-0 pt-1">
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                        selectedItems.includes(calculation.id)
                          ? "bg-blue-500 border-blue-500 text-white"
                          : "border-gray-300 hover:border-blue-400"
                      }`}
                    >
                      {selectedItems.includes(calculation.id) && (
                        <span className="text-xs">✓</span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-1 flex-wrap">
                      <span className="text-sm">🍖</span>
                      <h4 className="font-semibold text-gray-900 text-sm truncate flex-1 min-w-0">
                        {calculation.cookingType}
                      </h4>
                      <span className="bg-amber-100 text-amber-800 text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0">
                        {calculation.weight}kg
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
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
                </div>
              </button>
            ) : (
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-1 flex-wrap">
                    <span className="text-sm">🍖</span>
                    <h4 className="font-semibold text-gray-900 text-sm truncate flex-1 min-w-0">
                      {calculation.cookingType}
                    </h4>
                    <span className="bg-amber-100 text-amber-800 text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0">
                      {calculation.weight}kg
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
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
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs px-1 py-1 hover:scale-105 flex-shrink-0"
                  data-testid={`delete-calculation-${calculation.id}`}
                  onClick={() => handleDeleteCalculation(calculation.id)}
                  size="small"
                  variant="danger"
                >
                  ❌
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
