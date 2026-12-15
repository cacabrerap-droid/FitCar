import { useState, useMemo } from 'react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { storageService } from '../../services/storageService';
import { formatNumber } from '../ui/utils';
import type { SavedProduct } from '../../types';

interface MealsDatabaseProps {
  onProduct: (product: SavedProduct) => void;
}

const SOURCE_ICONS: Record<string, React.ReactNode> = {
  barcode: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="3" y2="18"></line><line x1="7" y1="6" x2="7" y2="18"></line><line x1="11" y1="6" x2="11" y2="18"></line><line x1="15" y1="6" x2="15" y2="18"></line><line x1="19" y1="6" x2="19" y2="18"></line><line x1="23" y1="6" x2="23" y2="18"></line></svg>,
  ai_photo: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>,
  ai_text: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line><line x1="8" y1="19" x2="8" y2="22"></line><line x1="16" y1="19" x2="16" y2="22"></line></svg>,
  manual: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"/></svg>,
  recipe: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"/></svg>,
};

const SOURCE_LABELS: Record<string, string> = {
  barcode: 'Escaneado',
  ai_photo: 'Foto IA',
  ai_text: 'Voz IA',
  manual: 'Manual',
  recipe: 'Receta',
};

export default function MealsDatabase({ onProduct }: MealsDatabaseProps) {
  const [query, setQuery] = useState('');
  const products = useMemo(() => storageService.getProducts(), []);

  const filtered = products
    .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <Card variant="outlined" padding="lg" radius="3xl" className="border-border/50">
      <div className="space-y-4">
        <Input
          label="Buscar en tu base de datos"
          placeholder="Ej: marraqueta, huevos, pollo..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>}
        />

        {products.length > 0 && (
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              {products.length} alimentos guardados
            </span>
          </div>
        )}

        {products.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-16 h-16 rounded-full bg-surface flex items-center justify-center mx-auto mb-4">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#26262B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <p className="text-gray-400 font-medium">No hay alimentos guardados aún</p>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
              Escanea un producto, usa la IA o agrégalo manualmente desde el análisis
            </p>
          </div>
        ) : (
          <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1">
            {filtered.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                onSelect={() => onProduct(product)}
                onDelete={() => {
                  if (window.confirm(`¿Eliminar "${product.name}"?`)) {
                    storageService.deleteProduct(product.id);
                    window.dispatchEvent(new Event('storage-change'));
                  }
                }}
              />
            ))}
          </div>
        )}

        {filtered.length === 0 && products.length > 0 && (
          <div className="text-center py-8 text-gray-400">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2 opacity-50">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <p className="text-sm">No se encontraron coincidencias</p>
          </div>
        )}
      </div>
    </Card>
  );
}

function ProductRow({ product, onSelect, onDelete }: { product: SavedProduct; onSelect: () => void; onDelete: () => void }) {
  const [showActions, setShowActions] = useState(false);
  const macros = product.macrosPer100g;

  return (
    <div className="group relative">
      <button
        onClick={onSelect}
        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/50 hover:bg-surface-hover active:bg-surface transition-colors"
        aria-label={`Ver ${product.name}`}
      >
        <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center flex-shrink-0 text-gray-400">
          {SOURCE_ICONS[product.source] || SOURCE_ICONS.manual}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-white truncate">{product.name}</p>
            <span className="text-xs font-semibold text-gold whitespace-nowrap">
              {formatNumber(macros.calories)} kcal / 100g
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-xs text-gray-400">
              {product.servingSize}
            </span>
            {product.brand && (
              <>
                <span className="text-[10px] text-gray-600">·</span>
                <span className="text-xs text-gray-400 truncate max-w-[100px]">{product.brand}</span>
              </>
            )}
            <span className="text-[10px] text-gray-600">·</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface text-gray-400 text-[10px] font-medium">
              {SOURCE_ICONS[product.source]}
              {SOURCE_LABELS[product.source]}
            </span>
          </div>

          <div className="flex items-center gap-1.5 mt-2">
            {macros.protein > 0 && (
              <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/20 px-1.5 py-0.5 rounded-full">
                {macros.protein}g P
              </span>
            )}
            {macros.carbs > 0 && (
              <span className="text-[10px] font-semibold text-orange-400 bg-orange-500/20 px-1.5 py-0.5 rounded-full">
                {macros.carbs}g C
              </span>
            )}
            {macros.fat > 0 && (
              <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/20 px-1.5 py-0.5 rounded-full">
                {macros.fat}g G
              </span>
            )}
          </div>
        </div>

        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#26262B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
          <path d="M9 18l6-6-6-6"/>
        </svg>
      </button>

      {showActions && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowActions(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-4xl p-4 animate-slide-up border-t border-border" style={{ zIndex: 100 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">{product.name}</h3>
              <button onClick={() => setShowActions(false)} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-gray-300 hover:bg-surface-hover active:bg-surface transition-colors" onClick={() => { setShowActions(false); onSelect(); }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"/></svg>
                Ver detalle nutricional
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-red-400 hover:bg-red-500/10 active:bg-red-500/20 transition-colors" onClick={() => { setShowActions(false); onDelete(); }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
                Eliminar de mi base de datos
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={(e) => { e.stopPropagation(); setShowActions(!showActions); }}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Más opciones"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="1"></circle>
          <circle cx="19" cy="12" r="1"></circle>
          <circle cx="5" cy="12" r="1"></circle>
        </svg>
      </button>
    </div>
  );
}