import { Settings } from 'lucide-react';
import type { DailyGoals, FoodItem, MealKey, MacroTotals } from '../../types';
import { MEALS } from '../../types';
import DateSelector from './DateSelector';
import CaloriesDonut from './CaloriesDonut';
import MacroBar from './MacroBar';
import MealSection from './MealSection';
import { Button } from '../ui/Button';

interface DailyDashboardProps {
  date: string;
  onDateChange: (date: string) => void;
  goals: DailyGoals;
  onOpenSettings: () => void;
  meals: { key: MealKey; items: FoodItem[] }[];
  onAddToMeal: (key: MealKey) => void;
  onRemoveItem: (key: MealKey, itemId: string) => void;
  onUpdateGrams: (key: MealKey, itemId: string, grams: number) => void;
  dailyTotals: MacroTotals;
  remaining: { calories: number; protein: number; carbs: number; fat: number };
}

export default function DailyDashboard({
  date,
  onDateChange,
  goals,
  onOpenSettings,
  meals,
  onAddToMeal,
  onRemoveItem,
  onUpdateGrams,
  dailyTotals,
  remaining,
}: DailyDashboardProps) {
  const consumedPct = goals.calories > 0 ? Math.min(dailyTotals.calories / goals.calories, 1) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <DateSelector date={date} onChange={onDateChange} />
        <Button variant="outline" size="sm" onClick={onOpenSettings} className="w-9 h-9 p-0">
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-100 dark:border-slate-700 p-5">
        <div className="mb-4">
          <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">Meta diaria</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-3xl font-bold text-slate-900 dark:text-slate-50">{goals.calories}</span>
            <span className="text-sm text-slate-500 dark:text-slate-500">kcal / día</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
            <div className="h-full bg-emerald-50 dark:bg-emerald-900/300 rounded-full transition-all" style={{ width: `${consumedPct * 100}%` }} />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <CaloriesDonut consumed={dailyTotals.calories} goal={goals.calories} />
          <div className="flex-1 px-4">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-500 mb-1">
              <span>Consumidas</span>
              <span className="font-bold text-slate-900 dark:text-slate-50">{dailyTotals.calories} kcal</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-500 mb-1">
              <span>Restantes</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{remaining.calories} kcal</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <MacroBar label="Proteínas" value={dailyTotals.protein} goal={goals.protein} color="protein" />
        <MacroBar label="Carbohidratos" value={dailyTotals.carbs} goal={goals.carbs} color="carbs" />
        <MacroBar label="Grasas" value={dailyTotals.fat} goal={goals.fat} color="fat" />
      </div>

      {MEALS.map((meal) => (
        <MealSection
          key={meal.key}
          mealKey={meal.key}
          label={meal.label}
          color={meal.color}
          items={meals.find((m) => m.key === meal.key)?.items || []}
          onAdd={() => onAddToMeal(meal.key)}
          onRemove={(itemId) => onRemoveItem(meal.key, itemId)}
          onUpdateGrams={(itemId, grams) => onUpdateGrams(meal.key, itemId, grams)}
        />
      ))}
    </div>
  );
}
