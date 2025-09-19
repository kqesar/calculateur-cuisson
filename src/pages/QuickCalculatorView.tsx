import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { getFromLocalStorage, setDataToLocalStorage } from "../lib/storage";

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
    // Récupérer la préférence depuis localStorage, par défaut false (masqué)
    const savedHelp = getFromLocalStorage<boolean>("quickCalc_showHelp");
    return savedHelp ?? false;
  });

  // Sauvegarder la préférence d'affichage de l'aide
  const toggleHelp = () => {
    const newShowHelp = !showHelp;
    setShowHelp(newShowHelp);
    setDataToLocalStorage("quickCalc_showHelp", newShowHelp);
  };

  // Calculer automatiquement la valeur manquante
  useEffect(() => {
    const numericValues = {
      a: values.a?.trim() ? parseFloat(values.a) : null,
      b: values.b?.trim() ? parseFloat(values.b) : null,
      c: values.c?.trim() ? parseFloat(values.c) : null,
      d: values.d?.trim() ? parseFloat(values.d) : null,
    };

    // Compter les valeurs non nulles et valides
    const validEntries = Object.entries(numericValues).filter(
      ([, value]) => value !== null && !Number.isNaN(value as number),
    );

    // Si on a exactement 3 valeurs, calculer la 4ème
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
            // A = (B × C) / D
            result = (b! * c!) / d!;
            formula = "A = (B × C) / D";
            calculationStr = `A = (${b} × ${c}) / ${d} = ${result}`;
            break;
          case "b":
            // B = (A × D) / C
            result = (a! * d!) / c!;
            formula = "B = (A × D) / C";
            calculationStr = `B = (${a} × ${d}) / ${c} = ${result}`;
            break;
          case "c":
            // C = (A × D) / B
            result = (a! * d!) / b!;
            formula = "C = (A × D) / B";
            calculationStr = `C = (${a} × ${d}) / ${b} = ${result}`;
            break;
          case "d":
            // D = (B × C) / A
            result = (b! * c!) / a!;
            formula = "D = (B × C) / A";
            calculationStr = `D = (${b} × ${c}) / ${a} = ${result}`;
            break;
          default:
            return;
        }

        // Arrondir à 6 décimales max pour éviter les problèmes de précision
        result = Math.round(result * 1000000) / 1000000;

        setCalculation({
          calculation: calculationStr,
          formula,
          missingField,
          result,
        });

        // Mettre à jour la valeur calculée
        setValues((prev) => ({
          ...prev,
          [missingField]: result.toString(),
        }));
      }
    } else if (validEntries.length < 3) {
      // Reset uniquement si on a moins de 3 valeurs
      setCalculation(null);
    }
    // Si on a 4 valeurs, on garde l'état calculation existant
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
      "w-full px-3 py-2 border rounded-lg text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors";

    if (calculation?.missingField === field) {
      return `${baseClassName} bg-green-50 border-green-400 text-green-800`;
    }

    return `${baseClassName} border-gray-300`;
  };

  // Mémoriser les classes CSS pour forcer le re-rendu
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
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          {t("quick_calc_title")}
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          {t("quick_calc_description")}
        </p>
        <p className="text-sm text-blue-600 italic">{t("quick_calc_help")}</p>
      </div>

      {/* Section d'aide pour débutants */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-center justify-center">
          <button
            aria-expanded={showHelp}
            aria-label={
              showHelp ? t("quick_calc_help_hide") : t("quick_calc_help_show")
            }
            className={`
              inline-flex items-center px-4 py-2 rounded-lg font-medium text-sm
              transition-all duration-200 ease-in-out
              border-2 focus:outline-none focus:ring-2 focus:ring-offset-2
              ${
                showHelp
                  ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700 hover:border-blue-700 focus:ring-blue-500"
                  : "bg-white text-blue-600 border-blue-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 focus:ring-blue-500"
              }
              touch-target shadow-sm hover:shadow-md
            `}
            data-testid="help-toggle-button"
            onClick={toggleHelp}
            type="button"
          >
            {showHelp ? (
              <>
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                {t("quick_calc_help_hide")}
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                {t("quick_calc_help_show")}
              </>
            )}
          </button>
        </div>

        {showHelp && (
          <div
            className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300"
            data-testid="help-content"
          >
            <div className="bg-white rounded-xl p-6 border border-blue-200 shadow-sm">
              <h3 className="font-bold text-blue-900 mb-4 text-center text-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 mr-2 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                {t("quick_calc_help_title")}
              </h3>

              <div className="space-y-4 text-sm text-gray-700">
                <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 text-xs font-bold">?</span>
                  </div>
                  <p className="leading-relaxed">{t("quick_calc_help_what")}</p>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                  <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                      />
                    </svg>
                  </div>
                  <p className="leading-relaxed">{t("quick_calc_help_how")}</p>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                  <div className="flex-shrink-0 w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-orange-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>
                  <p className="leading-relaxed">
                    {t("quick_calc_help_example")}
                  </p>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg border-l-4 border-purple-400">
                  <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>
                  <p className="leading-relaxed">{t("quick_calc_help_tip")}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grille de calcul */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
          {/* Input A */}
          <div className="space-y-2">
            <label
              className="block text-sm font-medium text-gray-700 text-center"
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
          <div className="space-y-2">
            <label
              className="block text-sm font-medium text-gray-700 text-center"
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
          <div className="space-y-2">
            <label
              className="block text-sm font-medium text-gray-700 text-center"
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
          <div className="space-y-2">
            <label
              className="block text-sm font-medium text-gray-700 text-center"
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
        <div className="mt-6 text-center">
          <Button
            data-testid="clear-button"
            disabled={!values.a && !values.b && !values.c && !values.d}
            onClick={handleClear}
          >
            {t("quick_calc_clear")}
          </Button>
        </div>
      </div>

      {/* Résultat du calcul */}
      {calculation && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-green-800 mb-4 text-center">
            {t("quick_calc_result_title")}
          </h3>

          <div className="space-y-3 max-w-2xl mx-auto">
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="text-sm text-gray-600 mb-1">
                {t("quick_calc_formula")}
              </div>
              <div className="text-lg font-mono text-gray-800">
                {calculation.formula}
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="text-sm text-gray-600 mb-1">
                {t("quick_calc_calculation")}
              </div>
              <div className="text-lg font-mono text-gray-800">
                {calculation.calculation}
              </div>
            </div>

            <div className="bg-green-100 rounded-lg p-4 border border-green-300">
              <div className="text-center">
                <div className="text-sm text-green-700 mb-1">
                  {calculation.missingField &&
                    t(
                      `quick_calc_input_${calculation.missingField.toLowerCase()}`,
                    )}
                </div>
                <div className="text-2xl font-bold text-green-800">
                  {calculation.result}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Représentation visuelle */}
      <div
        className="bg-gray-50 border border-gray-200 rounded-xl p-6"
        data-testid="visual-representation"
      >
        <h3 className="font-semibold text-gray-900 mb-4 text-center">
          {t("quick_calc_visual_title")}
        </h3>
        <div className="flex items-center justify-center space-x-4 text-xl font-mono">
          <span
            className={`px-3 py-2 rounded border-2 ${values.a ? "bg-blue-100 border-blue-300" : "bg-gray-100 border-gray-300"}`}
          >
            {values.a || "A"}
          </span>
          <span className="text-gray-600">/</span>
          <span
            className={`px-3 py-2 rounded border-2 ${values.b ? "bg-blue-100 border-blue-300" : "bg-gray-100 border-gray-300"}`}
          >
            {values.b || "B"}
          </span>
          <span className="text-gray-600">=</span>
          <span
            className={`px-3 py-2 rounded border-2 ${values.c ? "bg-blue-100 border-blue-300" : "bg-gray-100 border-gray-300"}`}
          >
            {values.c || "C"}
          </span>
          <span className="text-gray-600">/</span>
          <span
            className={`px-3 py-2 rounded border-2 ${values.d ? "bg-blue-100 border-blue-300" : "bg-gray-100 border-gray-300"}`}
          >
            {values.d || "D"}
          </span>
        </div>
        <p className="text-center text-sm text-gray-600 mt-4">
          {t("quick_calc_visual_description")}
        </p>
      </div>
    </div>
  );
};
