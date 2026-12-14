import type { DailyGoals, FoodItem, MealKey, MacroTotals } from '../types';
import DailyDashboard from '../components/dashboard/DailyDashboard';

export interface HomeProps {
  date: string;
  setDate: (d: string) => void;
  goals: DailyGoals;
  onOpenSettings: () => void;
  meals: { key: MealKey; items: FoodItem[] }[];
  onAddToMeal: (key: MealKey) => void;
  onRemoveItem: (key: MealKey, itemId: string) => void;
  onUpdateGrams: (key: MealKey, itemId: string, grams: number) => void;
  dailyTotals: MacroTotals;
  remaining: { calories: number; protein: number; carbs: number; fat: number };
}

export default function Home({
  date,
  setDate,
  goals,
  onOpenSettings,
  meals,
  onAddToMeal,
  onRemoveItem,
  onUpdateGrams,
  dailyTotals,
  remaining,
}: HomeProps) {
  return (
    <DailyDashboard
      date={date}
      onDateChange={setDate}
      goals={goals}
      onOpenSettings={onOpenSettings}
      meals={meals}
      onAddToMeal={onAddToMeal}
      onRemoveItem={onRemoveItem}
      onUpdateGrams={onUpdateGrams}
      dailyTotals={dailyTotals}
      remaining={remaining}
    />
  );
}
