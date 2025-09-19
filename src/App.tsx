import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "./App.css";
import { LanguageSelector } from "./components/LanguageSelector.tsx";
import { initializeStorageSync } from "./lib/storageSync.ts";
import { CalculatorView } from "./pages/CalculatorView.tsx";
import { QuickCalculatorView } from "./pages/QuickCalculatorView.tsx";

type AppView = "cooking" | "quick";

export const App = () => {
  const { t } = useTranslation();
  const [currentView, setCurrentView] = useState<AppView>("cooking");

  // Initialiser la synchronisation au démarrage
  useEffect(() => {
    initializeStorageSync().catch((error) => {
      console.error("Erreur initialisation synchronisation:", error);
    });
  }, []);

  const getNavButtonClass = (view: AppView) => {
    const baseClass =
      "px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base";
    return currentView === view
      ? `${baseClass} bg-white text-blue-600 shadow-md`
      : `${baseClass} bg-blue-500 hover:bg-blue-600 text-white`;
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-50">
      {/* Header avec navigation */}
      <header className="bg-blue-400 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between">
            {/* Titre et sélecteur de langue */}
            <div className="flex items-center justify-between">
              <h1 className="font-bold text-lg text-white sm:text-xl">
                Calculateur cuisine
              </h1>

              {/* Sélecteur de langue sur mobile */}
              <div className="sm:hidden">
                <LanguageSelector />
              </div>
            </div>

            {/* Navigation et sélecteur de langue desktop */}
            <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4">
              {/* Navigation */}
              <nav
                aria-label="Navigation principale"
                className="flex space-x-2 sm:space-x-3"
              >
                <button
                  aria-current={currentView === "cooking" ? "page" : undefined}
                  className={getNavButtonClass("cooking")}
                  onClick={() => setCurrentView("cooking")}
                  type="button"
                >
                  {t("navigation_cooking_calculator")}
                </button>
                <button
                  aria-current={currentView === "quick" ? "page" : undefined}
                  className={getNavButtonClass("quick")}
                  onClick={() => setCurrentView("quick")}
                  type="button"
                >
                  {t("navigation_quick_calc")}
                </button>
              </nav>

              {/* Sélecteur de langue sur desktop */}
              <div className="hidden sm:block">
                <LanguageSelector />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto">
        {currentView === "cooking" && <CalculatorView />}
        {currentView === "quick" && <QuickCalculatorView />}
      </main>
    </div>
  );
};
