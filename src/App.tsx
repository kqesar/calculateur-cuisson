import { Calculator, ChefHat, Zap } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "./App.css";
import { LanguageSelector } from "./components/LanguageSelector.tsx";

const CalculatorView = lazy(() =>
  import("./pages/CalculatorView").then((module) => ({
    default: module.CalculatorView,
  })),
);
const QuickCalculatorView = lazy(() =>
  import("./pages/QuickCalculatorView").then((module) => ({
    default: module.QuickCalculatorView,
  })),
);

type AppView = "cooking" | "quick";

export const App = () => {
  const { t } = useTranslation();
  const [currentView, setCurrentView] = useState<AppView>("cooking");

  useEffect(() => {
    import("./lib/storageSync")
      .then(({ initializeStorageSync }) => initializeStorageSync())
      .catch((error) => {
        console.error("Erreur initialisation synchronisation:", error);
      });
  }, []);

  const getNavButtonClass = (view: AppView) => {
    const baseClass =
      "flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl font-medium transition-all duration-150 text-xs sm:text-sm";
    return currentView === view
      ? `${baseClass} bg-blue-600 text-white shadow-sm font-semibold`
      : `${baseClass} text-slate-600 hover:bg-slate-100 hover:text-slate-900`;
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-800 flex flex-col">
      {/* Clean, Simple, High-Contrast Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex flex-col space-y-2.5 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between">
            {/* Titre et sélecteur mobile */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                    Calculateur cuisine
                  </h1>
                </div>
              </div>

              {/* Sélecteur sur mobile */}
              <div className="sm:hidden">
                <LanguageSelector />
              </div>
            </div>

            {/* Navigation et sélecteur desktop */}
            <div className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-3">
              <nav
                aria-label="Navigation principale"
                className="flex space-x-1.5 p-1 bg-slate-100/80 rounded-2xl border border-slate-200/60"
              >
                <button
                  aria-current={currentView === "cooking" ? "page" : undefined}
                  className={getNavButtonClass("cooking")}
                  onClick={() => setCurrentView("cooking")}
                  type="button"
                >
                  <Calculator className="w-4 h-4" />
                  <span>{t("navigation_cooking_calculator")}</span>
                </button>
                <button
                  aria-current={currentView === "quick" ? "page" : undefined}
                  className={getNavButtonClass("quick")}
                  onClick={() => setCurrentView("quick")}
                  type="button"
                >
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>{t("navigation_quick_calc")}</span>
                </button>
              </nav>

              {/* Sélecteur sur desktop */}
              <div className="hidden sm:block">
                <LanguageSelector />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-4 py-5 sm:py-6">
        <Suspense
          fallback={
            <div className="flex flex-col justify-center items-center py-24 gap-3">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500 font-medium">
                Chargement...
              </p>
            </div>
          }
        >
          {currentView === "cooking" && <CalculatorView />}
          {currentView === "quick" && <QuickCalculatorView />}
        </Suspense>
      </main>
    </div>
  );
};
