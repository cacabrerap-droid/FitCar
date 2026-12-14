import { useState, useEffect } from 'react';
import { Save, Plus } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn } from '../ui/utils';
import { storageService } from '../../services/storageService';
import { useFoodEntries } from '../../hooks/useFoodEntries';
import type { AIAnalysis, AIIngredient, FoodItem, MealKey, MacroNutrients } from '../../types';
import { zeroTotals, addTotals, scaleMacros } from '../../types';

interface ReviewProps {
  analysis?: AIAnalysis;
  product?: any;
  onConfirm: () => void;
  onClose: () => void;
}

const MEAL_OPTIONS: { key: MealKey; label: string }[] = [
  { key: 'breakfast', label: 'Desayuno' },
  { key: 'lunch', label: 'Almuerzo' },
  { key: 'snack', label: 'Once / Snack' },
  { key: 'dinner', label: 'Cena' },
];

export default function ReviewConfirmation({ analysis, product, onConfirm, onClose }: ReviewProps) {
  const [mealKey, setMealKey] = useState<MealKey>('lunch');
  const [saveToDb, setSaveToDb] = useState(false);
  const [items, setItems] = useState<AIIngredient[]>([]);
  const { addItem, remaining } = useFoodEntries();

  useEffect(() => {
    const ing: AIIngredient[] = analysis?.ingredients?.map((i, index) => ({ ...i, id: `ing_${index}` })) || [];
    if (product && ing.length === 0) {
      const m: MacroNutrients = product.macrosPer100g || {};
      ing.push({
        id: `ing_${Date.now()}`,
        name: product.name,
        grams: 100,
        calories: m.calories ?? 0,
        protein: m.protein ?? 0,
        carbs: m.carbs ?? 0,
        fat: m.fat ?? 0,
        fiber: m.fiber,
        sugar: m.sugar,
        sodium: m.sodium,
        saturatedFat: m.saturatedFat,
      });
    }
    setItems(ing);
  }, [analysis, product]);

  const totals = items.reduce((acc, i) => addTotals(acc, { calories: i.calories, protein: i.protein, carbs: i.carbs, fat: i.fat }), zeroTotals());

  const updateGrams = (id: string, grams: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, grams, ...scaleMacros(i, grams / i.grams) } : i)),
    );
  };

  const removeItem = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const addIngredient = () => {
    setItems((prev) => [...prev, { id: `new_${Date.now()}`, name: 'Nuevo alimento', grams: 100, calories: 0, protein: 0, carbs: 0, fat: 0 }]);
  };

  const confirm = () => {
    const now = Date.now();
    const foodItems: FoodItem[] = items.map((i) => ({
      id: i.id || `${i.name}-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: i.name,
      quantityGrams: i.grams,
      macros: {
        calories: i.calories,
        protein: i.protein,
        carbs: i.carbs,
        fat: i.fat,
        fiber: i.fiber,
        sugar: i.sugar,
        sodium: i.sodium,
        saturatedFat: i.saturatedFat,
      },
      source: 'ai_photo',
      createdAt: now,
    }));
    foodItems.forEach((f) => addItem(mealKey, f));
    if (saveToDb) {
      foodItems.forEach((f) => {
        storageService.saveProduct({
          id: f.id,
          name: f.name,
          brand: f.brand,
          barcode: f.barcode,
          macrosPer100g: { ...f.macros, servingSize: `${f.quantityGrams} g` },
          servingSize: `${f.quantityGrams} g`,
          source: 'manual',
          createdAt: f.createdAt,
        });
      });
    }
    onConfirm();
  };

  const remainingCalories = Math.max(0, remaining.calories);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-900 dark:text-slate-50">Revisar antes de guardar</h3>
        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{totals.calories} kcal</span>
      </div>

      <div className="mb-3">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 dark:text-slate-500 mb-1">Momento del día</label>
        <div className="flex gap-1">
          {MEAL_OPTIONS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMealKey(m.key)}
              className={cn('flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors border', mealKey === m.key ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 text-emerald-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:bg-slate-800')}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 mb-3 max-h-[240px] overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-lg p-2 border border-slate-100 dark:border-slate-700">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500 mt-0.5">
                <span>{item.grams} g</span>
                <span className="text-slate-300">·</span>
                <span>{item.calories} kcal</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={item.grams}
                onChange={(e) => updateGrams(item.id, Math.max(0, Number(e.target.value) || 0))}
                className="w-16 text-xs text-center rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1"
              />
              <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)} className="w-7 h-7 p-0 text-red-500">
                <span className="text-[10px] leading-none">×</span>
              </Button>
            </div>
          </div>
        ))}
        <div className="flex justify-end pt-1">
          <Button variant="outline" size="sm" onClick={addIngredient} className="text-xs">
            <Plus className="w-3 h-3 mr-1" /> Agregar otro
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <input
          id="save-db"
          type="checkbox"
          checked={saveToDb}
          onChange={() => setSaveToDb(!saveToDb)}
          className="w-4 h-4 rounded border-slate-300 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500"
        />
        <label htmlFor="save-db" className="text-sm text-slate-700 cursor-pointer">
          Guardar también en «Mis alimentos y productos»
        </label>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 mb-3">
        <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 dark:text-slate-500 mb-1">
          <span>Total esta comida</span>
          <span className="font-bold text-slate-900 dark:text-slate-50">{totals.calories} kcal</span>
        </div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-500">
          <span>Calorías restantes del día</span>
          <span className={`font-bold ${remainingCalories >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{remainingCalories} kcal</span>
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" fullWidth onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="emerald" fullWidth onClick={confirm} disabled={items.length === 0}>
          <Save className="w-4 h-4 mr-2" /> Agregar al diario
        </Button>
      </div>
    </Card>
  );
}
