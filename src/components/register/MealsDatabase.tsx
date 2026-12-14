import { useState, useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { storageService } from '../../services/storageService';
import type { SavedProduct } from '../../types';

interface MealsDatabaseProps {
  onProduct: (product: SavedProduct) => void;
}

export default function MealsDatabase({ onProduct }: MealsDatabaseProps) {
  const [query, setQuery] = useState('');
  const products = useMemo(() => storageService.getProducts(), []);

  const filtered = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <Card>
      <div className="space-y-3">
        <Input label="Buscar en tu base de datos" placeholder="Ej: marraqueta, huevos, pollo..." value={query} onChange={(e) => setQuery(e.target.value)} />
        {products.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500">
            <p>No hay alimentos guardados aún.</p>
            <p className="text-[10px] text-slate-300 mt-1">Escanea un producto o guarda uno desde el análisis de IA.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => onProduct(p)}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-left hover:bg-slate-50 dark:bg-slate-800 transition-colors"
              >
                <div>
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-200">{p.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-500">{p.brand || ''} {p.barcode ? `· ${p.barcode}` : ''} · {p.servingSize}</div>
                </div>
                <ChevronRight className="w-3 h-3 text-slate-400 dark:text-slate-500" />
              </button>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
