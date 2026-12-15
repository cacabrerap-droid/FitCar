import { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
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
    badge: 'bg-emerald-50 text-emerald-700', 
    iconBg: 'bg-emerald-50', 
    iconColor: 'text-emerald-500',
    addBg: 'bg-emerald-50',
    addColor: 'text-emerald-600',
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
    badge: 'bg-blue-50 text-blue-700', 
    iconBg: 'bg-blue-50', 
    iconColor: 'text-blue-500',
    addBg: 'bg-blue-50',
    addColor: 'text-blue-600',
    emptyIcon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
        <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
      </svg>
    ),
  },
  carbs: { 
    dot: 'bg-orange-500', 
    badge: 'bg-orange-50 text-orange-700', 
    iconBg: 'bg-orange-50', 
    iconColor: 'text-orange-500',
    addBg: 'bg-orange-50',
    addColor: 'text-orange-600',
    emptyIcon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
      </svg>
    ),
  },
  fat: { 
    dot: 'bg-amber-500', 
    badge: 'bg-amber-50 text-amber-700', 
    iconBg: 'bg-amber-50', 
    iconColor: 'text-amber-500',
    addBg: 'bg-amber-50',
    addColor: 'text-amber-600',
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
          <h3 className="font-semibold text-slate-900">{label}</h3>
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
          <Card variant="outlined" padding="md" radius="2xl" className="text-center py-6">
            {config.emptyIcon}
            <p className="text-sm text-slate-500">No hay alimentos registrados</p>
            <p className="text-xs text-slate-400 mt-1">Toca el botón + para agregar</p>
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
        <Button variant="outline" size="sm" fullWidth onClick={onAdd} className="mt-2">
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

  return (
    <Card variant="default" padding="sm" radius="2xl" className="meal-row flex items-center gap-3 transition-all duration-150 hover:shadow-card-hover active:scale-[0.99]">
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
          <p className="font-medium text-slate-900 truncate pr-2">{item.name}</p>
          <span className="text-sm font-semibold text-emerald-600 whitespace-nowrap">
            {item.macros.calories.toLocaleString('es-ES')} kcal
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="text-xs text-slate-500">
            {item.quantityGrams.toLocaleString('es-ES')} g
          </span>
          {item.brand && (
            <>
              <span className="text-[10px] text-slate-300">·</span>
              <span className="text-xs text-slate-500 truncate max-w-[120px]">{item.brand}</span>
            </>
          )}
        </div>
        <div className="mt-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {item.macros.protein > 0 && (
              <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                {item.macros.protein}g P
              </span>
            )}
            {item.macros.carbs > 0 && (
              <span className="text-[10px] font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full">
                {item.macros.carbs}g C
              </span>
            )}
            {item.macros.fat > 0 && (
              <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                {item.macros.fat}g G
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className="relative">
          <button
            onClick={() => setIsEditingGrams(true)}
            className="w-20 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-sm font-medium text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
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
                className="w-full h-full bg-transparent text-center text-sm font-medium text-slate-900 focus:outline-none"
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
            className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 active:scale-95 transition-all"
            aria-label="Más opciones"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="19" cy="12" r="1"></circle>
              <circle cx="5" cy="12" r="1"></circle>
            </svg>
          </button>
          
          {showActions && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-2xl shadow-lg border border-slate-100 py-1 z-10 animate-scale-in">
              {onEdit && (
                <button
                  onClick={() => { setShowActions(false); onEdit(); }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
              )}
              <button
                onClick={() => { setShowActions(false); onRemove(); }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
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
