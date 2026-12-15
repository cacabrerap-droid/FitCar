import { useState, useEffect, useCallback, useRef } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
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

const MEAL_OPTIONS: { key: MealKey; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'breakfast', label: 'Desayuno', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"/></svg>, color: 'emerald' },
  { key: 'lunch', label: 'Almuerzo', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"/></svg>, color: 'protein' },
  { key: 'snack', label: 'Once / Snack', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>, color: 'fat' },
  { key: 'dinner', label: 'Cena', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>, color: 'carbs' },
];

export default function ReviewConfirmation({ analysis, product, onConfirm, onClose }: ReviewProps) {
  const [mealKey, setMealKey] = useState<MealKey>('lunch');
  const [saveToDb, setSaveToDb] = useState(false);
  const [items, setItems] = useState<AIIngredient[]>([]);
  const { addItem, remaining, goals, dailyTotals } = useFoodEntries();

  useEffect(() => {
    const ing: AIIngredient[] = analysis?.ingredients?.map((i, idx) => ({ ...i, id: `ing_${idx}` })) || [];
    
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

  const totals = items.reduce(
    (acc, i) => addTotals(acc, { calories: i.calories, protein: i.protein, carbs: i.carbs, fat: i.fat }),
    zeroTotals()
  );

  const updateGrams = useCallback((id: string, grams: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, grams, ...scaleMacros(i, grams / i.grams) } : i))
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addIngredient = useCallback(() => {
    setItems((prev) => [...prev, { id: `new_${Date.now()}`, name: 'Nuevo alimento', grams: 100, calories: 0, protein: 0, carbs: 0, fat: 0 }]);
  }, []);

  const confirm = useCallback(() => {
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
      source: analysis ? 'ai_photo' : 'manual',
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
  }, [items, mealKey, saveToDb, addItem, onConfirm]);

  const remainingCalories = Math.max(0, remaining.calories);

  return (
    <Card variant="elevated" padding="lg" radius="3xl" className="animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Revisar antes de guardar</h3>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
          {totals.calories.toLocaleString('es-ES')} kcal
        </span>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-medium text-slate-600 mb-2">Momento del día</label>
        <div className="grid grid-cols-4 gap-2">
          {MEAL_OPTIONS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMealKey(m.key)}
              className={cn(
                'flex flex-col items-center gap-1.5 px-3 py-3 rounded-2xl border-2 transition-all',
                mealKey === m.key
                  ? `border-${m.color}-500 bg-${m.color}-50 text-${m.color}-700`
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              )}
            >
              <span className="text-xl">{m.icon}</span>
              <span className="text-xs font-semibold">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 mb-4 max-h-[280px] overflow-y-auto pr-1">
        {items.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-sm">
            No hay ingredientes para revisar
          </div>
        ) : (
          items.map((item) => (
            <ReviewItemRow
              key={item.id}
              item={item}
              onUpdateGrams={(grams) => updateGrams(item.id, grams)}
              onRemove={() => removeItem(item.id)}
            />
          ))
        )}
        
        {items.length > 0 && (
          <Button variant="outline" size="sm" onClick={addIngredient} className="w-full justify-center">
            <Plus className="w-4 h-4 mr-1" /> Agregar otro ingrediente
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3 mb-4 p-3 rounded-2xl bg-slate-50">
        <input
          id="save-db"
          type="checkbox"
          checked={saveToDb}
          onChange={() => setSaveToDb(!saveToDb)}
          className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 focus:ring-2"
        />
        <label htmlFor="save-db" className="text-sm text-slate-700 cursor-pointer flex-1">
          Guardar también en «Mis alimentos y productos»
        </label>
      </div>

      <div className="mb-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600">Total esta comida</span>
          <span className="font-bold text-slate-900">{totals.calories.toLocaleString('es-ES')} kcal</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Calorías restantes del día</span>
          <span className="font-bold text-emerald-600">{remainingCalories.toLocaleString('es-ES')} kcal</span>
        </div>
        <div className="mt-2 h-1.5 bg-emerald-100 rounded-full overflow-hidden">
          <div className="h-full gradient-emerald rounded-full transition-all" style={{ width: `${goals.calories > 0 ? Math.min((dailyTotals.calories + totals.calories) / goals.calories, 1) : 0}%` }} />
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="lg" fullWidth onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="emerald" size="lg" fullWidth onClick={confirm} disabled={items.length === 0}>
          <Save className="w-5 h-5 mr-2" /> Agregar al diario
        </Button>
      </div>
    </Card>
  );
}

interface ReviewItemRowProps {
  item: AIIngredient;
  onUpdateGrams: (grams: number) => void;
  onRemove: () => void;
}

function ReviewItemRow({ item, onUpdateGrams, onRemove }: ReviewItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [grams, setGrams] = useState(item.grams);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSubmit = () => {
    onUpdateGrams(grams);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') {
      setGrams(item.grams);
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-card flex items-center gap-3 animate-slide-up">
      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
        </svg>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium text-slate-900 truncate pr-2">{item.name}</p>
          <span className="text-sm font-semibold text-emerald-600 whitespace-nowrap">
            {item.calories.toLocaleString('es-ES')} kcal
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className="text-xs text-slate-500">
            {item.grams.toLocaleString('es-ES')} g
          </span>
          <div className="flex items-center gap-1">
            {item.protein > 0 && <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-full">{item.protein}g P</span>}
            {item.carbs > 0 && <span className="text-[10px] font-semibold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded-full">{item.carbs}g C</span>}
            {item.fat > 0 && <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-full">{item.fat}g G</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className="relative">
          <button
            onClick={() => setIsEditing(true)}
            className="w-20 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-sm font-medium text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
            aria-label={`Editar gramos de ${item.name}`}
          >
            {isEditing ? (
              <input
                ref={inputRef}
                type="number"
                value={grams}
                onChange={(e) => setGrams(Math.max(0, parseFloat(e.target.value) || 0))}
                onBlur={handleSubmit}
                onKeyDown={handleKeyDown}
                className="w-full h-full bg-transparent text-center text-sm font-medium text-slate-900 focus:outline-none"
                step="1"
                min="0"
                autoComplete="off"
              />
            ) : (
              <span>{item.grams.toLocaleString('es-ES')}</span>
            )}
          </button>
        </div>
        <button
          onClick={onRemove}
          className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 active:bg-red-200 transition-colors"
          aria-label={`Eliminar ${item.name}`}
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
