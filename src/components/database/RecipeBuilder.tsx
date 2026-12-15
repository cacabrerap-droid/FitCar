import { useState, useMemo } from 'react';
import { Plus, Minus, Trash2, Save, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { storageService } from '../../services/storageService';
import { formatNumber } from '../ui/utils';
import type { SavedProduct, FoodItem, MealKey } from '../../types';

interface RecipeBuilderProps {
  onClose: () => void;
  onSave?: (recipe: FoodItem) => void;
}

const MEAL_OPTIONS: { key: MealKey; label: string }[] = [
  { key: 'breakfast', label: 'Desayuno' },
  { key: 'lunch', label: 'Almuerzo' },
  { key: 'snack', label: 'Once / Snack' },
  { key: 'dinner', label: 'Cena' },
];

export default function RecipeBuilder({ onClose, onSave }: RecipeBuilderProps) {
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState<Array<{ product: SavedProduct; grams: number }>>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [targetMeal, setTargetMeal] = useState<MealKey>('lunch');

  const products = useMemo(() => storageService.getProducts(), []);
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const totals = useMemo(() => {
    return ingredients.reduce((acc, { product, grams }) => {
      const factor = grams / 100;
      const m = product.macrosPer100g;
      return {
        calories: acc.calories + Math.round(m.calories * factor),
        protein: Math.round((acc.protein + m.protein * factor) * 10) / 10,
        carbs: Math.round((acc.carbs + m.carbs * factor) * 10) / 10,
        fat: Math.round((acc.fat + m.fat * factor) * 10) / 10,
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [ingredients]);

  const addIngredient = (product: SavedProduct) => {
    setIngredients(prev => [...prev, { product, grams: 100 }]);
    setShowSearch(false);
    setSearchQuery('');
  };

  const updateGrams = (index: number, grams: number) => {
    setIngredients(prev => prev.map((ing, i) => i === index ? { ...ing, grams: Math.max(1, grams) } : ing));
  };

  const removeIngredient = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (ingredients.length === 0) return;

    const recipeItem: FoodItem = {
      id: `recipe_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      quantityGrams: ingredients.reduce((sum, ing) => sum + ing.grams, 0),
      macros: totals,
      source: 'recipe',
      createdAt: Date.now(),
    };

    if (onSave) {
      onSave(recipeItem);
    } else {
      storageService.saveProduct({
        id: recipeItem.id,
        name: recipeItem.name,
        macrosPer100g: { ...recipeItem.macros, servingSize: `${recipeItem.quantityGrams}g` },
        servingSize: `${recipeItem.quantityGrams}g`,
        source: 'recipe',
        createdAt: recipeItem.createdAt,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-black/50 backdrop-blur-sm w-full" onClick={onClose} />
      
      {/* Main Modal */}
      <div className="bg-card rounded-3xl shadow-elevated w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-scale-in border border-border" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border sticky top-0 bg-card/95 backdrop-blur z-10">
          <h2 className="text-lg font-bold text-white">Nueva receta</h2>
          <button onClick={onClose} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-safe-bottom space-y-4">
          {/* Recipe Name */}
          <Input
            label="Nombre de la receta"
            placeholder="Ej: Tortilla de patatas, Ensalada césar..."
            value={name}
            onChange={e => setName(e.target.value)}
          />

          {/* Macro Summary */}
          <Card variant="outlined" padding="md" radius="2xl" className="bg-gold/10 border-gold/20">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Kcal', value: totals.calories, color: 'text-emerald-400', unit: '' },
                { label: 'Proteína', value: `${totals.protein}g`, color: 'text-blue-400', unit: '' },
                { label: 'Carbos', value: `${totals.carbs}g`, color: 'text-orange-400', unit: '' },
                { label: 'Grasas', value: `${totals.fat}g`, color: 'text-amber-400', unit: '' },
              ].map(({ label, value, color }) => (
                <div key={label} className={`p-2 rounded-xl bg-surface ${color}`}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{label}</div>
                  <div className="text-lg font-bold text-white mt-0.5">{value}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Ingredients List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">Ingredientes ({ingredients.length})</h3>
              <Button variant="emerald" size="sm" onClick={() => setShowSearch(true)}>
                <Plus className="w-4 h-4 mr-1" /> Agregar
              </Button>
            </div>

            {ingredients.length === 0 ? (
              <Card variant="outlined" padding="md" radius="2xl" className="text-center py-6 border-border/50">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#26262B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
                  <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
                </svg>
                <p className="text-gray-400">No hay ingredientes aún</p>
                <p className="text-xs text-gray-500 mt-1">Toca "Agregar" para buscar alimentos</p>
              </Card>
            ) : (
              <div className="space-y-2">
                {ingredients.map((ing, index) => (
                  <Card variant="default" padding="sm" radius="2xl" key={index} className="flex items-center gap-3 border-border/50 bg-card">
                    <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center flex-shrink-0">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{ing.product.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs">
                        <span className="text-gray-400">{ing.grams}g</span>
                        <span className="text-emerald-400 font-semibold">{ing.product.macrosPer100g.calories * ing.grams / 100 | 0} kcal</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateGrams(index, Math.max(1, ing.grams - 1))}
                        className="w-8 h-8 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={ing.grams}
                        onChange={e => updateGrams(index, Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-16 h-8 rounded-xl border border-border bg-surface px-2 text-center text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold"
                        min="1"
                      />
                      <button
                        onClick={() => updateGrams(index, ing.grams + 1)}
                        className="w-8 h-8 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeIngredient(index)}
                        className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20"
                        aria-label="Eliminar ingrediente"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Meal Picker for direct add */}
            {onSave && (
              <Card variant="outlined" padding="md" radius="2xl" className="bg-blue-500/10 border-blue-500/20">
                <h3 className="font-semibold text-white mb-3">Agregar directamente a:</h3>
                <div className="grid grid-cols-4 gap-2">
                  {MEAL_OPTIONS.map(m => (
                    <button
                      key={m.key}
                      onClick={() => {
                        setTargetMeal(m.key);
                      }}
                      className={`flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-xl border-2 transition-all ${
                        targetMeal === m.key
                          ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                          : 'border-border/50 text-gray-400 hover:border-border hover:bg-surface'
                      }`}
                    >
                      <span className="text-sm font-semibold">{m.label}</span>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Action Buttons - INSIDE main modal */}
          <div className="flex gap-2 p-4 border-t border-border bg-card/95 backdrop-blur">
            <Button variant="outline" fullWidth onClick={onClose} className="border-border/50 hover:bg-surface-hover">Cancelar</Button>
            <Button variant="emerald" fullWidth onClick={handleSave} disabled={!name.trim() || ingredients.length === 0}>
              <Save className="w-5 h-5 mr-2" /> Guardar receta
            </Button>
          </div>
        </div>
      </div>

      {/* Search Modal - rendered as sibling to main modal */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowSearch(false)}>
          <div className="bg-black/50 backdrop-blur-sm w-full" onClick={() => setShowSearch(false)} />
          <div className="bg-card rounded-3xl shadow-elevated w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden border border-border" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-border sticky top-0 bg-card/95 backdrop-blur z-10">
              <h3 className="font-semibold text-white">Buscar alimento</h3>
              <button onClick={() => setShowSearch(false)} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Input
                placeholder="Buscar en tu base de datos..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                leftIcon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>}
              />
              <div className="space-y-1 mt-3 max-h-[400px] overflow-y-auto">
                {filteredProducts.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">No se encontraron alimentos</p>
                ) : (
                  <div>
                    {filteredProducts.map(p => (
                      <button
                        key={p.id}
                        onClick={() => addIngredient(p)}
                        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/50 hover:bg-surface-hover text-left transition-colors"
                      >
                        <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center flex-shrink-0 text-gray-400">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{p.name}</p>
                          <div className="flex items-center gap-2 mt-0.5 text-xs">
                            <span className="text-gray-400">{p.servingSize}</span>
                            {p.brand && <span className="text-gray-500 truncate">{p.brand}</span>}
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-gold">
                          {formatNumber(p.macrosPer100g.calories)} kcal/100g
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}