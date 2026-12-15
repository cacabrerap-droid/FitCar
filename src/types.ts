export type MealKey = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface MealInfo {
  key: MealKey;
  label: string;
  color: 'emerald' | 'protein' | 'carbs' | 'fat';
}

export const MEALS: MealInfo[] = [
  { key: 'breakfast', label: 'Desayuno', color: 'emerald' },
  { key: 'lunch', label: 'Almuerzo', color: 'protein' },
  { key: 'snack', label: 'Once / Snack', color: 'fat' },
  { key: 'dinner', label: 'Cena', color: 'carbs' },
];

export interface MacroNutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  saturatedFat?: number;
  servingSize?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  quantityGrams: number;
  macros: MacroNutrients;
  source: 'manual' | 'ai_photo' | 'ai_text' | 'barcode' | 'recipe';
  createdAt: number;
}

export interface MealEntry {
  key: MealKey;
  items: FoodItem[];
}

export interface DailyLog {
  date: string;
  meals: MealEntry[];
}

export interface DailyGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SavedProduct {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  macrosPer100g: MacroNutrients;
  servingSize: string;
  source: 'barcode' | 'ai_photo' | 'manual' | 'recipe';
  createdAt: number;
}

export interface AIIngredient {
  id?: string;
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  saturatedFat?: number;
}

export interface AIAnalysis {
  ingredients: AIIngredient[];
  totals: MacroNutrients;
  notes?: string;
}

export type Page = 'home' | 'voice' | 'social' | 'progress' | 'coach' | 'database' | 'settings' | 'review' | 'product';

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function zeroTotals(): MacroTotals {
  return { calories: 0, protein: 0, carbs: 0, fat: 0 };
}

export function addTotals(a: MacroTotals, b: MacroTotals): MacroTotals {
  return {
    calories: a.calories + b.calories,
    protein: a.protein + b.protein,
    carbs: a.carbs + b.carbs,
    fat: a.fat + b.fat,
  };
}

export function scaleMacros(macros: MacroNutrients, factor: number): MacroNutrients {
  return {
    calories: Math.round(macros.calories * factor),
    protein: Math.round(macros.protein * factor * 10) / 10,
    carbs: Math.round(macros.carbs * factor * 10) / 10,
    fat: Math.round(macros.fat * factor * 10) / 10,
    fiber: macros.fiber ? Math.round(macros.fiber * factor * 10) / 10 : undefined,
    sugar: macros.sugar ? Math.round(macros.sugar * factor * 10) / 10 : undefined,
    sodium: macros.sodium ? Math.round(macros.sodium * factor * 10) / 10 : undefined,
    saturatedFat: macros.saturatedFat ? Math.round(macros.saturatedFat * factor * 10) / 10 : undefined,
  };
}

export function mealTotals(items: FoodItem[]): MacroTotals {
  return items.reduce((acc, item) => addTotals(acc, item.macros), zeroTotals());
}
