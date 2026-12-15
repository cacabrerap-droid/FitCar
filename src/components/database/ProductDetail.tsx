import { useState } from 'react';
import { ChevronLeft, Trash2, Edit2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { storageService } from '../../services/storageService';
import { cn } from '../ui/utils';
import type { FoodItem, MealKey, MacroNutrients } from '../../types';

interface ProductDetailProps {
  productId: string;
  onClose: () => void;
  onAddToMeal: (key: MealKey, item: FoodItem) => void;
}

const MACRO_DISPLAY: Array<{ key: keyof MacroNutrients; label: string; color: string; bg: string; unit: string }> = [
  { key: 'calories', label: 'Kcal', color: 'text-emerald-400', bg: 'bg-emerald-500/20', unit: '' },
  { key: 'protein', label: 'Proteína', color: 'text-blue-400', bg: 'bg-blue-500/20', unit: 'g' },
  { key: 'carbs', label: 'Carbos', color: 'text-orange-400', bg: 'bg-orange-500/20', unit: 'g' },
  { key: 'fat', label: 'Grasas', color: 'text-amber-400', bg: 'bg-amber-500/20', unit: 'g' },
];

const DETAIL_MACROS: Array<{ key: keyof MacroNutrients; label: string; unit: string }> = [
  { key: 'fiber', label: 'Fibra', unit: 'g' },
  { key: 'sugar', label: 'Azúcares', unit: 'g' },
  { key: 'sodium', label: 'Sodio', unit: 'mg' },
  { key: 'saturatedFat', label: 'Grasas sat.', unit: 'g' },
];

export default function ProductDetail({ productId, onClose, onAddToMeal }: ProductDetailProps) {
  const products = storageService.getProducts();
  const product = products.find((p) => p.id === productId);
  const [showDetail, setShowDetail] = useState(false);
  const [grams, setGrams] = useState(100);
  const [showActions, setShowActions] = useState(false);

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

  const getSourceLabel = (source: string) => {
    switch (source) {
      case 'barcode': return 'Escaneado';
      case 'ai_photo': return 'Foto IA';
      case 'ai_text': return 'Voz IA';
      case 'manual': return 'Manual';
      case 'recipe': return 'Receta';
      default: return source;
    }
  };

  return (
    <Card variant="elevated" padding="lg" radius="3xl" className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onClose} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover active:scale-95 transition-all" aria-label="Volver">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-white flex-1 text-center">{product.name}</h2>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface text-gray-400">
            {getSourceLabel(product.source)}
          </span>
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover active:scale-95 transition-all"
            aria-label="Más opciones"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="19" cy="12" r="1"></circle>
              <circle cx="5" cy="12" r="1"></circle>
            </svg>
          </button>
        </div>
      </div>

      {showActions && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowActions(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-4xl p-4 animate-slide-up border-t border-border" style={{ zIndex: 100 }}>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-gray-300 hover:bg-surface-hover" onClick={() => { setShowActions(false); }}>
                <Edit2 className="w-5 h-5" />
                Editar producto
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-red-400 hover:bg-red-500/10" onClick={() => { if (confirm('¿Eliminar este producto?')) { storageService.deleteProduct(product.id); onClose(); } }}>
                <Trash2 className="w-5 h-5" />
                Eliminar de mi base de datos
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mb-6">
        {MACRO_DISPLAY.map(({ key, label, color, bg, unit }) => (
          <div key={key} className={`rounded-2xl p-4 border border-border/50 ${bg} ${color}`}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-1 text-gray-400">{label}</div>
            <div className="text-2xl font-extrabold text-white">
              {scaled[key]}{unit}
            </div>
            <div className="text-xs text-gray-500 mt-1">por {grams}g</div>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-400 mb-2">Cantidad</label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setGrams(Math.max(1, grams - 1))}
            className="w-12 h-12 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover flex items-center justify-center font-bold text-xl"
            aria-label="Disminuir gramos"
          >
            −
          </button>
          <input
            type="number"
            value={grams}
            onChange={(e) => setGrams(Math.max(1, parseInt(e.target.value) || 1))}
            className="flex-1 h-12 rounded-xl border border-border bg-surface px-4 text-center text-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold"
            min="1"
            max="5000"
          />
          <span className="text-gray-400 font-medium">g</span>
          <button
            onClick={() => setGrams(grams + 1)}
            className="w-12 h-12 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover flex items-center justify-center font-bold text-xl"
            aria-label="Aumentar gramos"
          >
            +
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          {[25, 50, 100, 150, 200].map((g) => (
            <button
              key={g}
              onClick={() => setGrams(g)}
              className={cn('px-3 py-1.5 rounded-xl text-xs font-medium transition-colors', grams === g ? 'bg-gold text-bg' : 'bg-surface text-gray-400 hover:bg-surface-hover')}
            >
              {g}g
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={() => setShowDetail(!showDetail)}
          className="w-full flex items-center justify-between p-3 rounded-2xl border border-border/50 bg-card hover:bg-surface-hover transition-colors"
        >
          <span className="text-sm font-medium text-gray-400 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#26262B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M12 6v6l4 2"></path>
            </svg>
            Ver detalle nutricional completo
          </span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#26262B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn('transition-transform', showDetail && 'rotate-180')}>
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>

        {showDetail && (
          <div className="mt-3 pt-3 border-t border-border/50 animate-slide-up">
            <div className="grid grid-cols-2 gap-3">
              {DETAIL_MACROS.map(({ key, label, unit }) => (
                <div key={key} className="p-3 rounded-xl bg-surface">
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</div>
                  <div className="text-lg font-bold text-white mt-0.5">
                    {typeof m[key] === 'number' ? `${m[key]!.toFixed(1)} ${unit}` : '—'}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">por 100g</div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-xl bg-surface text-xs text-gray-400">
              <p>Porción de referencia: {product.servingSize}</p>
              <p className="mt-1">Fuente: {getSourceLabel(product.source)}</p>
              {product.barcode && <p className="mt-1">Código: {product.barcode}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Button variant="emerald" size="lg" fullWidth onClick={() => addToMeal('lunch')}>
          Agregar al almuerzo ({grams}g)
        </Button>
        <Button variant="outline" size="md" fullWidth onClick={() => addToMeal('dinner')} className="border-border/50 hover:bg-surface-hover">
          Agregar a la cena ({grams}g)
        </Button>
      </div>
    </Card>
  );
}