import "./App.css";
import { CalculatorView } from "./pages/CalculatorView.tsx";

export const App = () => (
  <>
    <div className="bg-blue-400 py-2 sm:py-4 pl-2 sm:pl-4">
      <span className="text-white text-lg sm:text-xl font-bold">Calculateur cuisine</span>
    </div>
    <CalculatorView />
  </>
);
