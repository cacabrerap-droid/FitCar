import { useCallback, useMemo, useState } from 'react';
import type { DailyLog, DailyGoals, FoodItem, MealKey } from '../types';
import { storageService } from '../services/storageService';
import { MEALS, addTotals, zeroTotals, mealTotals, scaleMacros } from '../types';

const emptyLog = (d: string): DailyLog => ({
  date: d,
  meals: MEALS.map((m) => ({ key: m.key, items: [] })),
});

export function useFoodEntries(initialDate?: string) {
  const [date, setDateState] = useState(initialDate || new Date().toISOString().slice(0, 10));
  const [goals, setGoalsState] = useState<DailyGoals>(storageService.getGoals());
  const [log, setLogState] = useState<DailyLog | null>(
    storageService.getLog(date) || emptyLog(date),
  );

  const save = useCallback((d: string, l: DailyLog) => {
    setLogState(l);
    storageService.saveLog(d, l);
  }, []);

  const addItem = useCallback(
    (mealKey: MealKey, item: FoodItem) => {
      const l = log || emptyLog(date);
      const meal = l.meals.find((m) => m.key === mealKey);
      if (meal) meal.items.push(item);
      else l.meals.push({ key: mealKey, items: [item] });
      save(date, l);
    },
    [date, log, save],
  );

  const removeItem = useCallback((mealKey: MealKey, itemId: string) => {
    const l = log || emptyLog(date);
    const meal = l.meals.find((m) => m.key === mealKey);
    if (meal) meal.items = meal.items.filter((i) => i.id !== itemId);
    save(date, l);
  }, [date, log, save]);

  const updateGrams = useCallback((mealKey: MealKey, itemId: string, grams: number) => {
    const l = log || emptyLog(date);
    const meal = l.meals.find((m) => m.key === mealKey);
    const item = meal?.items.find((i) => i.id === itemId);
    if (!item) return;
    const factor = grams / item.quantityGrams;
    item.quantityGrams = grams;
    item.macros = scaleMacros(item.macros, factor);
    save(date, l);
  }, [date, log, save]);

  const totalsByMeal = useMemo(() => {
    const out: Record<MealKey, ReturnType<typeof zeroTotals>> = {
      breakfast: zeroTotals(),
      lunch: zeroTotals(),
      snack: zeroTotals(),
      dinner: zeroTotals(),
    };
    (log?.meals || []).forEach((m) => {
      out[m.key] = addTotals(out[m.key], mealTotals(m.items));
    });
    return out;
  }, [log]);

  const dailyTotals = useMemo(() => {
    return Object.values(totalsByMeal).reduce(addTotals, zeroTotals());
  }, [totalsByMeal]);

  const remaining = useMemo(() => {
    return {
      calories: Math.max(0, goals.calories - dailyTotals.calories),
      protein: Math.max(0, goals.protein - dailyTotals.protein),
      carbs: Math.max(0, goals.carbs - dailyTotals.carbs),
      fat: Math.max(0, goals.fat - dailyTotals.fat),
    };
  }, [dailyTotals, goals]);

  const meals = useMemo(() => log?.meals || [], [log]);

  return {
    date,
    setDate: setDateState,
    goals,
    setGoals: setGoalsState,
    log,
    meals,
    totalsByMeal,
    dailyTotals,
    remaining,
    addItem,
    removeItem,
    updateGrams,
    saveLog: save,
  };
}
