import './App.css'
import {CalculatorView} from "./pages/CalculatorView.tsx";

export const App = () => (
  <>
    <div className="bg-blue-400 py-4 pl-4">
      <span className="text-white text-xl font-bold">Calculateur cuisine</span>
    </div>
    <CalculatorView/>
  </>
)

export default App
