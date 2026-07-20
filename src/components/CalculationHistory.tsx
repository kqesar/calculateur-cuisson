import {
  Calendar,
  Check,
  CheckSquare,
  Clock,
  History,
  Square,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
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
} from "@/store/calculationHistory";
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
      <div className="text-center py-6 px-4 bg-slate-50/70 rounded-xl border border-slate-200">
        <div className="mx-auto w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-2 text-blue-600">
          <History aria-hidden="true" className="w-5 h-5" />
        </div>
        <p className="text-slate-800 font-semibold text-sm">
          {t("history_empty")}
        </p>
        <p className="text-slate-500 text-xs mt-0.5">
          Sauvegardez vos calculs pour les retrouver ici
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-sm text-slate-800 tracking-tight flex items-center gap-1.5">
            <span>{t("history_title")}</span>
            <span className="bg-blue-100 text-blue-700 text-xs font-mono font-bold px-2 py-0.5 rounded-full">
              {history.length}
            </span>
          </h4>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!selectionMode ? (
            <>
              <Button
                className="text-xs hidden min-[400px]:inline-flex bg-slate-100 hover:bg-slate-200 text-slate-800 border-0 px-2.5 py-1 rounded-lg font-medium gap-1"
                data-testid="selection-mode-button"
                onClick={handleToggleSelectionMode}
                size="small"
                variant="secondary"
              >
                <CheckSquare aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{t("history_select_mode")}</span>
              </Button>
              <Button
                className="text-xs px-2.5 py-1 rounded-lg font-medium gap-1 inline-flex items-center bg-rose-600 hover:bg-rose-500 text-white"
                data-testid="clear-history-button"
                onClick={handleClearHistory}
                size="small"
                variant="danger"
              >
                <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{t("history_clear_all")}</span>
              </Button>
            </>
          ) : (
            <>
              <div
                className="text-xs font-mono font-bold text-blue-700 px-2 py-1 bg-blue-50 rounded-lg whitespace-nowrap border border-blue-200"
                data-testid="selection-counter"
              >
                {selectedItems.length}
              </div>

              <Button
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border-0 px-2.5 py-1 rounded-lg font-medium gap-1 inline-flex items-center"
                data-testid="select-all-button"
                onClick={allSelected ? handleSelectNone : handleSelectAll}
                size="small"
                variant="secondary"
              >
                {allSelected ? (
                  <CheckSquare aria-hidden="true" className="w-3.5 h-3.5" />
                ) : (
                  <Square aria-hidden="true" className="w-3.5 h-3.5" />
                )}
                <span>
                  {allSelected
                    ? t("actions_select_none")
                    : t("actions_select_all")}
                </span>
              </Button>

              <Button
                className="text-xs px-2.5 py-1 rounded-lg font-medium gap-1 inline-flex items-center bg-rose-600 hover:bg-rose-500 text-white"
                data-testid="delete-selected-button"
                disabled={!someSelected}
                onClick={handleDeleteSelected}
                size="small"
                variant="danger"
              >
                <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                <span>
                  {t("history_delete_selected_count", {
                    count: selectedItems.length,
                  })}
                </span>
              </Button>

              <Button
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border-0 px-2.5 py-1 rounded-lg font-medium gap-1 inline-flex items-center"
                data-testid="cancel-selection-button"
                onClick={handleToggleSelectionMode}
                size="small"
                variant="secondary"
              >
                <X aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{t("actions_cancel")}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-2 max-h-80 overflow-y-auto pr-1">
        {!selectionMode && history.length > 0 && (
          <div className="min-[400px]:hidden mb-1">
            <Button
              className="w-full text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border-0 py-1.5 rounded-lg font-medium gap-1 inline-flex items-center justify-center"
              data-testid="mobile-selection-mode-button"
              onClick={handleToggleSelectionMode}
              size="small"
              variant="secondary"
            >
              <CheckSquare aria-hidden="true" className="w-3.5 h-3.5" />
              <span>{t("history_select_mode")}</span>
            </Button>
          </div>
        )}

        {history.map((calculation) => (
          <div
            className={`group bg-white border rounded-xl p-3 shadow-xs hover:border-slate-300 transition-colors ${
              selectedItems.includes(calculation.id)
                ? "border-blue-500 bg-blue-50/30"
                : "border-slate-200"
            } ${selectionMode ? "cursor-pointer" : ""}`}
            data-testid={`history-item-${calculation.id}`}
            key={calculation.id}
          >
            {selectionMode ? (
              <button
                className="w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg"
                onClick={() => handleSelectItem(calculation.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectItem(calculation.id);
                  }
                }}
                type="button"
              >
                <div className="flex justify-between items-center gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center ${
                        selectedItems.includes(calculation.id)
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {selectedItems.includes(calculation.id) && (
                        <Check
                          aria-hidden="true"
                          className="w-3 h-3 stroke-[3]"
                        />
                      )}
                    </div>
                    <Utensils
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-slate-400 flex-shrink-0"
                    />
                    <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                      {calculation.cookingType}
                    </span>
                    <span className="bg-slate-100 text-slate-800 text-xs font-mono px-1.5 py-0.5 rounded-md">
                      {calculation.weight}kg
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-600 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <Clock
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-orange-500"
                      />
                      <span className="font-bold text-slate-900">
                        {getTextCookingDuration(calculation.duration)}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ) : (
              <div className="flex justify-between items-center gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Utensils
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-slate-400 flex-shrink-0"
                  />
                  <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                    {calculation.cookingType}
                  </span>
                  <span className="bg-slate-100 text-slate-800 text-xs font-mono px-1.5 py-0.5 rounded-md">
                    {calculation.weight}kg
                  </span>
                  <div className="flex items-center gap-1 ml-2 text-xs text-slate-600">
                    <Clock
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-orange-500"
                    />
                    <span className="font-bold text-slate-900">
                      {getTextCookingDuration(calculation.duration)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1">
                    <Calendar
                      aria-hidden="true"
                      className="w-3 h-3 text-slate-400"
                    />
                    <DateDisplay
                      data-testid={`calculation-date-${calculation.id}`}
                      date={calculation.calculatedAt}
                      format="calculation"
                      showTooltip={true}
                    />
                  </div>

                  <Button
                    className="p-1 hover:bg-rose-50 rounded-lg text-rose-600 border-0"
                    data-testid={`delete-calculation-${calculation.id}`}
                    onClick={() => handleDeleteCalculation(calculation.id)}
                    size="small"
                    variant="secondary"
                  >
                    <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                    <span className="sr-only">Supprimer</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
