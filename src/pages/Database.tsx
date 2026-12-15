import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { storageService } from '../services/storageService';
import MealsDatabase from '../components/register/MealsDatabase';
import ProductDetail from '../components/database/ProductDetail';
import { Button } from '../components/ui/Button';
import type { SavedProduct } from '../types';

export default function Database({ onCreateRecipe }: { onCreateRecipe: () => void }) {
  const [productId, setProductId] = useState<string | null>(null);
  const [products, setProducts] = useState<SavedProduct[]>([]);

  useEffect(() => {
    const loadProducts = () => setProducts(storageService.getProducts());
    loadProducts();
    window.addEventListener('storage-change', loadProducts);
    return () => window.removeEventListener('storage-change', loadProducts);
  }, []);

  return (
    <div className="p-4 space-y-4 pt-safe-top">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Mis alimentos y productos</h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{products.length} guardados</span>
          <Button variant="emerald" size="sm" onClick={onCreateRecipe}>
            <Plus className="w-4 h-4 mr-1" /> Crear receta
          </Button>
        </div>
      </div>
      
      {productId && products.find(p => p.id === productId) ? (
        <ProductDetail
          productId={productId}
          onClose={() => setProductId(null)}
          onAddToMeal={() => setProductId(null)}
        />
      ) : (
        <MealsDatabase 
          onProduct={(p) => setProductId(p.id)} 
        />
      )}
    </div>
  );
}