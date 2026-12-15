import { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Edit2, ChevronDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { formatNumber } from '../ui/utils';
import type { FoodItem, MealKey } from '../../types';
import { mealTotals } from '../../types';

interface MealSectionProps {
  mealKey: MealKey;
  label: string;
  color: 'emerald' | 'protein' | 'carbs' | 'fat';
  items: FoodItem[];
  onAdd: () => void;
  onRemove: (itemId: string) => void;
  onUpdateGrams: (itemId: string, grams: number) => void;
  onEdit?: (item: FoodItem) => void;
}

const COLOR_CONFIG: Record<string, {
  dot: string;
  badge: string;
  iconBg: string;
  iconColor: string;
  addBg: string;
  addColor: string;
  emptyIcon: React.ReactNode;
}> = {
  emerald: {
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-500/20 text-emerald-400',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
    addBg: 'bg-emerald-500/20',
    addColor: 'text-emerald-400',
    emptyIcon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
        <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
        <path d="M21 12a.75.75 0 0 1-.75.75h-2.25a.75.75 0 0 1 0-1.5H21a.75.75 0 0 1 .75.75z"></path>
        <path d="M4.25 12a.75.75 0 0 0 0 1.5H6.5a.75.75 0 0 0 0-1.5H4.25z"></path>
      </svg>
    ),
  },
  protein: {
    dot: 'bg-blue-500',
    badge: 'bg-blue-500/20 text-blue-400',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    addBg: 'bg-blue-500/20',
    addColor: 'text-blue-400',
    emptyIcon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
        <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
      </svg>
    ),
  },
  carbs: {
    dot: 'bg-orange-500',
    badge: 'bg-orange-500/20 text-orange-400',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400',
    addBg: 'bg-orange-500/20',
    addColor: 'text-orange-400',
    emptyIcon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
      </svg>
    ),
  },
  fat: {
    dot: 'bg-amber-500',
    badge: 'bg-amber-500/20 text-amber-400',
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-400',
    addBg: 'bg-amber-500/20',
    addColor: 'text-amber-400',
    emptyIcon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M12 6v6l4 2"></path>
      </svg>
    ),
  },
};

export default function MealSection({
  label,
  color,
  items,
  onAdd,
  onRemove,
  onUpdateGrams,
  onEdit,
}: MealSectionProps) {
  const totals = mealTotals(items);
  const config = COLOR_CONFIG[color];

  return (
    <section className="animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${config.dot}`} aria-hidden="true" />
          <h3 className="font-semibold text-white">{label}</h3>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.badge}`}>
            {formatNumber(totals.calories)} kcal
          </span>
        </div>
        <button
          onClick={onAdd}
          className={`p-2 rounded-xl ${config.addBg} ${config.addColor} hover:opacity-80 active:scale-95 transition-all`}
          aria-label={`Agregar a ${label}`}
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <Card variant="outlined" padding="md" radius="2xl" className="text-center py-6 border-border/50">
            {config.emptyIcon}
            <p className="text-sm text-gray-400">No hay alimentos registrados</p>
            <p className="text-xs text-gray-500 mt-1">Toca el botón + para agregar</p>
          </Card>
        ) : (
          items.map((item) => (
            <FoodItemRow
              key={item.id}
              item={item}
              config={config}
              onRemove={() => onRemove(item.id)}
              onUpdateGrams={(grams) => onUpdateGrams(item.id, grams)}
              onEdit={onEdit ? () => onEdit(item) : undefined}
            />
          ))
        )}
      </div>

      {items.length > 0 && (
        <Button variant="outline" size="sm" fullWidth onClick={onAdd} className="mt-2 border-border/50 hover:bg-surface-hover">
          <Plus className="w-4 h-4" /> Agregar otro alimento
        </Button>
      )}
    </section>
  );
}

interface FoodItemRowProps {
  item: FoodItem;
  config: typeof COLOR_CONFIG.emerald;
  onRemove: () => void;
  onUpdateGrams: (grams: number) => void;
  onEdit?: () => void;
}

function FoodItemRow({ item, config, onRemove, onUpdateGrams, onEdit }: FoodItemRowProps) {
  const [isEditingGrams, setIsEditingGrams] = useState(false);
  const [gramsValue, setGramsValue] = useState(item.quantityGrams);
  const [showActions, setShowActions] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingGrams && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingGrams]);

  const handleGramsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Math.max(0, parseFloat(e.target.value) || 0);
    setGramsValue(val);
  };

  const handleGramsSubmit = () => {
    onUpdateGrams(gramsValue);
    setIsEditingGrams(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleGramsSubmit();
    if (e.key === 'Escape') {
      setGramsValue(item.quantityGrams);
      setIsEditingGrams(false);
    }
  };

  const detailMacros = {
    calories: item.macros.calories,
    protein: item.macros.protein,
    carbs: item.macros.carbs,
    fat: item.macros.fat,
    fiber: item.macros.fiber,
    sugar: item.macros.sugar,
    sodium: item.macros.sodium,
    saturatedFat: item.macros.saturatedFat,
  };

  return (
    <Card variant="default" padding="sm" radius="2xl" className="meal-row flex items-center gap-3 transition-all duration-150 hover:shadow-card-hover active:scale-[0.99] border-border/50 bg-card">
      <div className={`w-14 h-14 rounded-xl ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
        {item.source === 'barcode' ? (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="3" y2="18"></line>
            <line x1="7" y1="6" x2="7" y2="18"></line>
            <line x1="11" y1="6" x2="11" y2="18"></line>
            <line x1="15" y1="6" x2="15" y2="18"></line>
            <line x1="19" y1="6" x2="19" y2="18"></line>
            <line x1="23" y1="6" x2="23" y2="18"></line>
          </svg>
        ) : item.source === 'ai_photo' ? (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
        ) : item.source === 'ai_text' ? (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="22"></line>
            <line x1="8" y1="19" x2="8" y2="22"></line>
            <line x1="16" y1="19" x2="16" y2="22"></line>
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
          </svg>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium text-white truncate pr-2">{item.name}</p>
          <span className="text-sm font-semibold text-gold whitespace-nowrap">
            {item.macros.calories.toLocaleString('es-ES')} kcal
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="text-xs text-gray-400">
            {item.quantityGrams.toLocaleString('es-ES')} g
          </span>
          {item.brand && (
            <>
              <span className="text-[10px] text-gray-600">·</span>
              <span className="text-xs text-gray-400 truncate max-w-[120px]">{item.brand}</span>
            </>
          )}
        </div>
        <div className="mt-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {item.macros.protein > 0 && (
              <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full">
                {item.macros.protein}g P
              </span>
            )}
            {item.macros.carbs > 0 && (
              <span className="text-[10px] font-semibold text-orange-400 bg-orange-500/20 px-2 py-0.5 rounded-full">
                {item.macros.carbs}g C
              </span>
            )}
            {item.macros.fat > 0 && (
              <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                {item.macros.fat}g G
              </span>
            )}
          </div>
        </div>

        {showDetail && (
          <div className="mt-3 pt-3 border-t border-border/50 animate-slide-up">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Kcal', value: detailMacros.calories, color: 'text-emerald-400' },
                { label: 'Proteína', value: `${detailMacros.protein}g`, color: 'text-blue-400' },
                { label: 'Carbos', value: `${detailMacros.carbs}g`, color: 'text-orange-400' },
                { label: 'Grasas', value: `${detailMacros.fat}g`, color: 'text-amber-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className={`p-2 rounded-xl bg-surface ${color}`}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{label}</div>
                  <div className="text-base font-bold text-white mt-0.5">{value}</div>
                </div>
              ))}
            </div>
            {detailMacros.fiber !== undefined && detailMacros.fiber !== null && (
              <div className="mt-2 grid grid-cols-4 gap-2 text-center text-xs">
                {[
                  { label: 'Fibra', value: `${detailMacros.fiber}g`, color: 'text-green-400' },
                  { label: 'Azúcares', value: detailMacros.sugar !== undefined && detailMacros.sugar !== null ? `${detailMacros.sugar}g` : '—', color: 'text-orange-400' },
                  { label: 'Sodio', value: detailMacros.sodium !== undefined && detailMacros.sodium !== null ? `${detailMacros.sodium}mg` : '—', color: 'text-blue-400' },
                  { label: 'Grasas sat.', value: detailMacros.saturatedFat !== undefined && detailMacros.saturatedFat !== null ? `${detailMacros.saturatedFat}g` : '—', color: 'text-amber-400' },
                ].map(({ label, value, color }) => (
                  <div key={label} className={`p-2 rounded-xl bg-surface ${color}`}>
                    <div className="text-[9px] font-semibold uppercase tracking-wider text-gray-500">{label}</div>
                    <div className="text-sm font-bold text-white mt-0.5">{value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1">
        <div className="relative">
          <button
            onClick={() => setIsEditingGrams(true)}
            className="w-20 h-9 rounded-xl bg-surface border border-border flex items-center justify-center text-sm font-medium text-gray-300 hover:bg-surface-hover active:bg-border transition-colors"
            aria-label={`Editar gramos de ${item.name}`}
          >
            {isEditingGrams ? (
              <input
                ref={inputRef}
                type="number"
                value={gramsValue}
                onChange={handleGramsChange}
                onBlur={handleGramsSubmit}
                onKeyDown={handleKeyDown}
                className="w-full h-full bg-transparent text-center text-sm font-medium text-white focus:outline-none"
                step="1"
                min="0"
                autoComplete="off"
              />
            ) : (
              <span>{item.quantityGrams.toLocaleString('es-ES')}</span>
            )}
          </button>
        </div>

        <div className="relative">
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

          {showActions && (
            <div className="absolute right-0 top-full mt-1 w-44 bg-card border border-border rounded-2xl shadow-elevated py-1 z-10 animate-scale-in">
              {onEdit && (
                <button
                  onClick={() => { setShowActions(false); onEdit(); }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-surface-hover flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
              )}
              <button
                onClick={() => { setShowActions(false); setShowDetail(!showDetail); }}
                className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-surface-hover flex items-center gap-2"
              >
                <ChevronDown className="w-4 h-4" />
                {showDetail ? 'Ocultar detalle' : 'Ver detalle nutricional'}
              </button>
              <button
                onClick={() => { setShowActions(false); onRemove(); }}
                className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}