import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { getFromLocalStorage, setDataToLocalStorage } from "../lib/storage";
import { STORAGE_KEYS } from "../lib/storageKeys";

interface CrossProductValues {
  a: string;
  b: string;
  c: string;
  d: string;
}

interface CalculationResult {
  missingField: keyof CrossProductValues | null;
  formula: string;
  calculation: string;
  result: number;
}

export const QuickCalculatorView = () => {
  const { t } = useTranslation();
  const [values, setValues] = useState<CrossProductValues>({
    a: "",
    b: "",
    c: "",
    d: "",
  });
  const [calculation, setCalculation] = useState<CalculationResult | null>(
    null,
  );
  const [showHelp, setShowHelp] = useState<boolean>(() => {
    const savedHelp = getFromLocalStorage<boolean>(
      STORAGE_KEYS.QUICK_CALC_SHOW_HELP,
    );
    return savedHelp ?? false;
  });

  const toggleHelp = () => {
    const newShowHelp = !showHelp;
    setShowHelp(newShowHelp);
    setDataToLocalStorage(STORAGE_KEYS.QUICK_CALC_SHOW_HELP, newShowHelp);
  };

  useEffect(() => {
    const numericValues = {
      a: values.a?.trim() ? parseFloat(values.a) : null,
      b: values.b?.trim() ? parseFloat(values.b) : null,
      c: values.c?.trim() ? parseFloat(values.c) : null,
      d: values.d?.trim() ? parseFloat(values.d) : null,
    };

    const validEntries = Object.entries(numericValues).filter(
      ([, value]) => value !== null && !Number.isNaN(value as number),
    );

    if (validEntries.length === 3) {
      const missingField = Object.keys(numericValues).find((key) => {
        const value = numericValues[key as keyof typeof numericValues];
        return value === null || Number.isNaN(value as number);
      }) as keyof CrossProductValues;

      if (missingField) {
        let result: number;
        let formula: string;
        let calculationStr: string;

        const { a, b, c, d } = numericValues;

        switch (missingField) {
          case "a":
            result = (b! * c!) / d!;
            formula = "A = (B × C) / D";
            calculationStr = `A = (${b} × ${c}) / ${d} = ${result}`;
            break;
          case "b":
            result = (a! * d!) / c!;
            formula = "B = (A × D) / C";
            calculationStr = `B = (${a} × ${d}) / ${c} = ${result}`;
            break;
          case "c":
            result = (a! * d!) / b!;
            formula = "C = (A × D) / B";
            calculationStr = `C = (${a} × ${d}) / ${b} = ${result}`;
            break;
          case "d":
            result = (b! * c!) / a!;
            formula = "D = (B × C) / A";
            calculationStr = `D = (${b} × ${c}) / ${a} = ${result}`;
            break;
          default:
            return;
        }

        result = Math.round(result * 1000000) / 1000000;

        setCalculation({
          calculation: calculationStr,
          formula,
          missingField,
          result,
        });

        const resultStr = result.toString();
        if (values[missingField] !== resultStr) {
          setValues((prev) => {
            if (prev[missingField] === resultStr) return prev;
            return {
              ...prev,
              [missingField]: resultStr,
            };
          });
        }
      }
    } else if (validEntries.length < 3) {
      setCalculation(null);
    }
  }, [values]);

  const handleInputChange = (
    field: keyof CrossProductValues,
    value: string,
  ) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleClear = () => {
    setValues({ a: "", b: "", c: "", d: "" });
    setCalculation(null);
  };

  const getInputClassName = (field: string): string => {
    const baseClassName =
      "w-full px-3 py-2 border rounded-xl text-center text-base sm:text-lg font-bold focus:outline-none focus:ring-2 transition-all duration-150";

    if (calculation?.missingField === field) {
      return `${baseClassName} bg-green-50 border-green-400 text-green-800 focus:ring-green-500/20`;
    }

    return `${baseClassName} border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:ring-blue-600/15 hover:border-slate-400`;
  };

  const inputClasses = useMemo(
    () => ({
      a: getInputClassName("a"),
      b: getInputClassName("b"),
      c: getInputClassName("c"),
      d: getInputClassName("d"),
    }),
    [getInputClassName],
  );

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center justify-center w-11 h-11 bg-amber-500 text-white rounded-xl shadow-xs mb-1">
          <Calculator aria-hidden="true" className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {t("quick_calc_title")}
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto text-xs sm:text-sm">
          {t("quick_calc_description")}
        </p>
        <p className="text-xs text-blue-600 font-semibold">
          {t("quick_calc_help")}
        </p>
      </div>

      {/* Section d'aide */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-3 sm:p-4">
        <div className="flex items-center justify-center">
          <button
            aria-expanded={showHelp}
            aria-label={
              showHelp ? t("quick_calc_help_hide") : t("quick_calc_help_show")
            }
            className={`
              inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-medium text-xs
              transition-all duration-150 border focus:outline-none focus:ring-2
              ${
                showHelp
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
              }
            `}
            data-testid="help-toggle-button"
            onClick={toggleHelp}
            type="button"
          >
            {showHelp ? (
              <>
                <ChevronUp aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{t("quick_calc_help_hide")}</span>
              </>
            ) : (
              <>
                <ChevronDown aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{t("quick_calc_help_show")}</span>
              </>
            )}
          </button>
        </div>

        {showHelp && (
          <div
            className="mt-3.5 space-y-3 animate-in slide-in-from-top-2 duration-200"
            data-testid="help-content"
          >
            <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-xs">
              <h3 className="font-bold text-slate-900 mb-3 text-center text-sm flex items-center justify-center gap-2">
                <HelpCircle
                  aria-hidden="true"
                  className="w-4 h-4 text-blue-600"
                />
                <span>{t("quick_calc_help_title")}</span>
              </h3>

              <div className="space-y-2.5 text-xs text-slate-700">
                <div className="flex items-start gap-2.5 p-2.5 bg-blue-50/60 rounded-lg border border-blue-100">
                  <HelpCircle
                    aria-hidden="true"
                    className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5"
                  />
                  <p className="leading-relaxed font-medium">
                    {t("quick_calc_help_what")}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 bg-emerald-50/60 rounded-lg border border-emerald-100">
                  <CheckCircle2
                    aria-hidden="true"
                    className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5"
                  />
                  <p className="leading-relaxed font-medium">
                    {t("quick_calc_help_how")}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 bg-amber-50/60 rounded-lg border border-amber-100">
                  <Sparkles
                    aria-hidden="true"
                    className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5"
                  />
                  <p className="leading-relaxed font-medium">
                    {t("quick_calc_help_example")}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 bg-purple-50/60 rounded-lg border border-purple-100">
                  <Lightbulb
                    aria-hidden="true"
                    className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5"
                  />
                  <p className="leading-relaxed font-medium">
                    {t("quick_calc_help_tip")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grille de calcul */}
      <div className="bg-white rounded-2xl shadow-xs p-4 sm:p-6 border border-slate-200">
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          {/* Input A */}
          <div className="space-y-1">
            <label
              className="block text-xs font-bold text-slate-700 text-center uppercase tracking-wider"
              htmlFor="input-a"
            >
              {t("quick_calc_input_a")}
            </label>
            <Input
              className={inputClasses.a}
              data-testid="input-a"
              id="input-a"
              onChange={(e) => handleInputChange("a", e.target.value)}
              placeholder="0"
              step="any"
              type="number"
              value={values.a}
            />
          </div>

          {/* Input B */}
          <div className="space-y-1">
            <label
              className="block text-xs font-bold text-slate-700 text-center uppercase tracking-wider"
              htmlFor="input-b"
            >
              {t("quick_calc_input_b")}
            </label>
            <Input
              className={inputClasses.b}
              data-testid="input-b"
              id="input-b"
              onChange={(e) => handleInputChange("b", e.target.value)}
              placeholder="0"
              step="any"
              type="number"
              value={values.b}
            />
          </div>

          {/* Input C */}
          <div className="space-y-1">
            <label
              className="block text-xs font-bold text-slate-700 text-center uppercase tracking-wider"
              htmlFor="input-c"
            >
              {t("quick_calc_input_c")}
            </label>
            <Input
              className={inputClasses.c}
              data-testid="input-c"
              id="input-c"
              onChange={(e) => handleInputChange("c", e.target.value)}
              placeholder="0"
              step="any"
              type="number"
              value={values.c}
            />
          </div>

          {/* Input D */}
          <div className="space-y-1">
            <label
              className="block text-xs font-bold text-slate-700 text-center uppercase tracking-wider"
              htmlFor="input-d"
            >
              {t("quick_calc_input_d")}
            </label>
            <Input
              className={inputClasses.d}
              data-testid="input-d"
              id="input-d"
              onChange={(e) => handleInputChange("d", e.target.value)}
              placeholder="0"
              step="any"
              type="number"
              value={values.d}
            />
          </div>
        </div>

        {/* Bouton clear */}
        <div className="mt-5 text-center">
          <Button
            className="px-4 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5"
            data-testid="clear-button"
            disabled={!values.a && !values.b && !values.c && !values.d}
            onClick={handleClear}
            variant="secondary"
          >
            <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
            <span>{t("quick_calc_clear")}</span>
          </Button>
        </div>
      </div>

      {/* Résultat du calcul */}
      {calculation && (
        <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-4 sm:p-6 shadow-xs animate-in zoom-in-95 duration-200">
          <h3 className="text-base sm:text-lg font-bold text-emerald-900 mb-4 text-center flex items-center justify-center gap-1.5">
            <Sparkles aria-hidden="true" className="w-4 h-4 text-emerald-600" />
            <span>{t("quick_calc_result_title")}</span>
          </h3>

          <div className="space-y-3 max-w-md mx-auto">
            <div className="bg-white rounded-xl p-3 border border-emerald-200/80 shadow-xs">
              <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
                {t("quick_calc_formula")}
              </div>
              <div className="text-sm sm:text-base font-mono font-bold text-slate-900">
                {calculation.formula}
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-emerald-200/80 shadow-xs">
              <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
                {t("quick_calc_calculation")}
              </div>
              <div className="text-sm sm:text-base font-mono font-bold text-slate-900">
                {calculation.calculation}
              </div>
            </div>

            <div className="bg-emerald-600 rounded-xl p-4 text-white shadow-xs text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-100 mb-0.5">
                {calculation.missingField &&
                  t(
                    `quick_calc_input_${calculation.missingField.toLowerCase()}`,
                  )}
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-bold">
                {calculation.result}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Représentation visuelle */}
      <div
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs"
        data-testid="visual-representation"
      >
        <h3 className="font-bold text-slate-900 mb-4 text-center text-sm sm:text-base">
          {t("quick_calc_visual_title")}
        </h3>
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-lg sm:text-xl font-mono font-bold">
          <span
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              values.a
                ? "bg-blue-50 border-blue-400 text-blue-900"
                : "bg-slate-50 border-slate-200 text-slate-500"
            }`}
          >
            {values.a || "A"}
          </span>
          <span className="text-slate-400 font-bold">/</span>
          <span
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              values.b
                ? "bg-blue-50 border-blue-400 text-blue-900"
                : "bg-slate-50 border-slate-200 text-slate-500"
            }`}
          >
            {values.b || "B"}
          </span>
          <span className="text-slate-400 font-bold">=</span>
          <span
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              values.c
                ? "bg-blue-50 border-blue-400 text-blue-900"
                : "bg-slate-50 border-slate-200 text-slate-500"
            }`}
          >
            {values.c || "C"}
          </span>
          <span className="text-slate-400 font-bold">/</span>
          <span
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              values.d
                ? "bg-blue-50 border-blue-400 text-blue-900"
                : "bg-slate-50 border-slate-200 text-slate-500"
            }`}
          >
            {values.d || "D"}
          </span>
        </div>
        <p className="text-center text-xs text-slate-500 mt-3 font-medium">
          {t("quick_calc_visual_description")}
        </p>
      </div>
    </div>
  );
};
