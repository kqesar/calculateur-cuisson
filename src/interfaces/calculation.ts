export interface ICalculationHistory {
  id: string;
  cookingType: string;
  weight: number;
  duration: number;
  calculatedAt: string; // ISO string for better storage and serialization
}
