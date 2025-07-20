import "./App.css";
import { CalculatorView } from "./pages/CalculatorView.tsx";

export const App = () => (
  <div className="min-h-screen overflow-x-hidden">
    <div className="bg-blue-400 py-2 pl-2 sm:py-4 sm:pl-4">
      <span className="font-bold text-lg text-white sm:text-xl">
        Calculateur cuisine
      </span>
    </div>
    <CalculatorView />
  </div>
);
