import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { storageService } from '../../services/storageService';
import type { SavedProduct, FoodItem, MealKey } from '../../types';

interface ProductDetailProps {
  productId: string;
  onClose: () => void;
  onAddToMeal: (key: MealKey, item: FoodItem) => void;
}

const MACRO_LABELS: Array<{ label: string; key: keyof SavedProduct['macrosPer100g']; color: string; unit: string }> = [
  { label: 'Kcal', key: 'calories', color: 'emerald', unit: '' },
  { label: 'Proteína', key: 'protein', color: 'protein', unit: 'g' },
  { label: 'Carbos', key: 'carbs', color: 'carbs', unit: 'g' },
  { label: 'Grasas', key: 'fat', color: 'fat', unit: 'g' },
];

const DETAIL_LABELS: Array<{ label: string; key: keyof SavedProduct['macrosPer100g']; unit: string }> = [
  { label: 'Fibra', key: 'fiber', unit: 'g' },
  { label: 'Azúcares', key: 'sugar', unit: 'g' },
  { label: 'Sodio', key: 'sodium', unit: 'mg' },
  { label: 'Grasas sat.', key: 'saturatedFat', unit: 'g' },
];

const colorClass = (color: string) => {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-100 text-emerald-700';
    case 'protein':
      return 'bg-blue-50 dark:bg-blue-900/30 border-blue-100 text-blue-700';
    case 'carbs':
      return 'bg-orange-50 dark:bg-orange-900/30 border-orange-100 text-orange-700';
    default:
      return 'bg-amber-50 dark:bg-amber-900/30 border-amber-100 text-amber-700';
  }
};

export default function ProductDetail({ productId, onClose, onAddToMeal }: ProductDetailProps) {
  const products = storageService.getProducts();
  const product = products.find((p) => p.id === productId);
  const [showDetail, setShowDetail] = useState(false);
  const [grams, setGrams] = useState(100);

  if (!product) return null;

  const m = product.macrosPer100g;
  const factor = grams / 100;
  const scaled = {
    calories: Math.round(m.calories * factor),
    protein: Math.round(m.protein * factor * 10) / 10,
    carbs: Math.round(m.carbs * factor * 10) / 10,
    fat: Math.round(m.fat * factor * 10) / 10,
  };

  const addToMeal = (key: MealKey) => {
    const item: FoodItem = {
      id: `prod_${product.id}_${Date.now()}`,
      name: product.name,
      brand: product.brand,
      barcode: product.barcode,
      quantityGrams: grams,
      macros: { calories: scaled.calories, protein: scaled.protein, carbs: scaled.carbs, fat: scaled.fat },
      source: product.source,
      createdAt: Date.now(),
    };
    onAddToMeal(key, item);
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <Button variant="outline" size="sm" onClick={onClose} className="w-8 h-8 p-0">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex-1">{product.name}</h2>
        <span className="text-xs text-slate-400 dark:text-slate-500">{product.source}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {MACRO_LABELS.map(({ label, key, color, unit }) => {
          const cls = 'rounded-2xl p-3 border border-slate-100 dark:border-slate-700 ' + colorClass(color);
          return (
            <div key={label} className={cls}>
              <div className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider">{label}</div>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {scaled[key]}{unit}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm text-slate-500 dark:text-slate-500">Gramos</span>
        <input
          type="number"
          value={grams}
          onChange={(e) => setGrams(Math.max(1, Number(e.target.value) || 1))}
          className="w-20 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-center text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
        <span className="text-xs text-slate-400 dark:text-slate-500">g</span>
      </div>

      <button
        onClick={() => setShowDetail(!showDetail)}
        className="flex items-center gap-2 w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-600 dark:text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:bg-slate-800 transition-colors"
      >
        <span className={`w-4 h-4 ${showDetail ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
          {showDetail ? '▲' : '▼'}
        </span>
        <span>{showDetail ? 'Ocultar detalle nutricional' : 'Ver detalle nutricional completo'}</span>
      </button>

      {showDetail && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {DETAIL_LABELS.map(({ label, key, unit }) => (
              <div key={label} className="text-xs">
                <div className="text-slate-500 dark:text-slate-500 uppercase tracking-wider">{label}</div>
                <div className="text-slate-800 dark:text-slate-200">
                  {typeof m[key] === 'number' ? m[key].toFixed(1) : '—'} {unit}
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-500">
            Porción: {product.servingSize} · Fuente: {product.source}
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2">
        <Button variant="emerald" fullWidth onClick={() => addToMeal('lunch')}>
          Agregar al almuerzo ({grams} g)
        </Button>
        <Button variant="outline" size="sm" fullWidth onClick={() => addToMeal('dinner')}>
          Agregar a la cena ({grams} g)
        </Button>
      </div>
    </Card>
  );
}
