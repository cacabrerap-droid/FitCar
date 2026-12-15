import { Settings } from 'lucide-react';
import { IconButton } from '../ui/Button';
import { Card } from '../ui/Card';
import DateSelector from './DateSelector';
import MealSection from './MealSection';
import type { DailyGoals, FoodItem, MealKey, MacroTotals } from '../../types';
import { MEALS } from '../../types';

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
    <div className="space-y-4 pb-4 pt-safe-top">
      <div className="flex items-center justify-between px-2">
        <DateSelector date={date} onChange={onDateChange} />
        <IconButton variant="default" size="sm" onClick={onOpenSettings} aria-label="Ajustes">
          <Settings className="w-5 h-5" />
        </IconButton>
      </div>

      <Card variant="elevated" padding="lg" radius="3xl" className="animate-slide-up">
        <div className="mb-4">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Meta diaria</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-3xl font-extrabold text-white">{goals.calories.toLocaleString('es-ES')}</span>
            <span className="text-sm text-gray-400">kcal / día</span>
          </div>
          <div className="w-full h-2 bg-surface rounded-full mt-2 overflow-hidden">
            <div className="h-full gradient-gold rounded-full transition-all duration-1000" style={{ width: `${consumedPct * 100}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="relative w-40 h-40 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#EAB308" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="42" stroke="#26262B" strokeWidth="12" fill="none" />
              <circle
                cx="50" cy="50" r="42"
                stroke="url(#goldGradient)"
                strokeWidth="12"
                fill="none"
                strokeDasharray="263.89"
                strokeDashoffset={263.89 * (1 - consumedPct)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-extrabold text-white">
                {Math.max(0, goals.calories - dailyTotals.calories).toLocaleString('es-ES')}
              </span>
              <span className="text-xs font-medium text-gray-400">restantes</span>
            </div>
          </div>

          <div className="flex-1 space-y-2.5">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Consumidas</span>
              <span className="font-bold text-white">{dailyTotals.calories.toLocaleString('es-ES')} kcal</span>
            </div>
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Restantes</span>
              <span className="font-bold text-gold">{remaining.calories.toLocaleString('es-ES')} kcal</span>
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>Quemadas</span>
              <span className="font-bold text-white">—</span>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-border grid grid-cols-2 gap-3">
          <div className="text-center p-3 rounded-2xl bg-gold/10 border border-gold/20">
            <p className="text-xs font-semibold text-gold uppercase tracking-wider">Consumidas</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">{dailyTotals.calories.toLocaleString('es-ES')} kcal</p>
          </div>
          <div className="text-center p-3 rounded-2xl bg-surface border border-border">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Restantes</p>
            <p className="text-2xl font-extrabold text-gold mt-0.5">{remaining.calories.toLocaleString('es-ES')} kcal</p>
          </div>
        </div>
      </Card>

      <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="w-full">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="font-semibold text-blue-400">Proteína</span>
            <span className="font-bold text-white">{dailyTotals.protein.toLocaleString('es-ES')} / {goals.protein.toLocaleString('es-ES')}g</span>
          </div>
          <div className="w-full h-2 bg-surface rounded-full overflow-hidden border border-border/50">
            <div className="h-full bg-blue-500 rounded-full transition-all duration-1000" style={{ width: `${goals.protein > 0 ? Math.min(dailyTotals.protein / goals.protein, 1) : 0}%` }} />
          </div>
        </div>
        <div className="w-full">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="font-semibold text-orange-400">Carbohidratos</span>
            <span className="font-bold text-white">{dailyTotals.carbs.toLocaleString('es-ES')} / {goals.carbs.toLocaleString('es-ES')}g</span>
          </div>
          <div className="w-full h-2 bg-surface rounded-full overflow-hidden border border-border/50">
            <div className="h-full bg-orange-500 rounded-full transition-all duration-1000" style={{ width: `${goals.carbs > 0 ? Math.min(dailyTotals.carbs / goals.carbs, 1) : 0}%` }} />
          </div>
        </div>
        <div className="w-full">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="font-semibold text-amber-400">Grasas</span>
            <span className="font-bold text-white">{dailyTotals.fat.toLocaleString('es-ES')} / {goals.fat.toLocaleString('es-ES')}g</span>
          </div>
          <div className="w-full h-2 bg-surface rounded-full overflow-hidden border border-border/50">
            <div className="h-full bg-amber-500 rounded-full transition-all duration-1000" style={{ width: `${goals.fat > 0 ? Math.min(dailyTotals.fat / goals.fat, 1) : 0}%` }} />
          </div>
        </div>
      </div>

      <div className="space-y-5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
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
    </div>
  );
}