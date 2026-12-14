import { Plus } from 'lucide-react';
import type { FoodItem, MealKey } from '../../types';
import { mealTotals } from '../../types';
import { Button } from '../ui/Button';

interface MealSectionProps {
  mealKey: MealKey;
  label: string;
  color: 'emerald' | 'protein' | 'carbs' | 'fat';
  items: FoodItem[];
  onAdd: () => void;
  onRemove: (itemId: string) => void;
  onUpdateGrams: (itemId: string, grams: number) => void;
}

const COLOR_BG: Record<string, string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-900/30',
  protein: 'bg-blue-50 dark:bg-blue-900/30',
  carbs: 'bg-orange-50 dark:bg-orange-900/30',
  fat: 'bg-amber-50 dark:bg-amber-900/30',
};
const COLOR_TEXT: Record<string, string> = {
  emerald: 'text-emerald-600 dark:text-emerald-400',
  protein: 'text-blue-600 dark:text-blue-400',
  carbs: 'text-orange-600 dark:text-orange-400',
  fat: 'text-amber-600 dark:text-amber-400',
};

export default function MealSection({
  label,
  color,
  items,
  onAdd,
  onRemove,
  onUpdateGrams,
}: MealSectionProps) {
  const totals = mealTotals(items);
  const itemNodes = items.length === 0 ? (
    <div className="text-xs text-slate-400 dark:text-slate-500 text-center py-2">Sin alimentos aún</div>
  ) : (
    items.map((item) => (
      <div key={item.id} className="flex items-center justify-between bg-white dark:bg-slate-900/50 rounded-lg p-2 border border-slate-100 dark:border-slate-700">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{item.name}</span>
            {item.quantityGrams && (
              <span className="text-xs text-slate-400 dark:text-slate-500">· {item.quantityGrams} g</span>
            )}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-500">
            {item.macros.protein}g P · {item.macros.carbs}g C · {item.macros.fat}g G
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={item.quantityGrams}
            onChange={(e) => onUpdateGrams(item.id, Math.max(0, Number(e.target.value) || 0))}
            className="w-14 text-xs text-center rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(item.id)}
            className="w-7 h-7 p-0 text-red-500"
            title="Eliminar"
          >
            <span className="text-[10px] leading-none">×</span>
          </Button>
        </div>
      </div>
    ))
  );

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${COLOR_BG[color]} ${COLOR_TEXT[color]}`} />
          <span className="font-semibold text-slate-800 dark:text-slate-200">{label}</span>
        </div>
        <span className="text-xs font-bold text-slate-500 dark:text-slate-500">{totals.calories} kcal</span>
      </div>
      <div className="space-y-1">{itemNodes}</div>
      <Button variant="outline" size="sm" onClick={onAdd} className="w-full text-xs py-1.5">
        <Plus className="w-3 h-3 mr-1" /> Agregar alimento
      </Button>
    </div>
  );
}
