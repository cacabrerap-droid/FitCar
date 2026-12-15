import { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import MealsDatabase from '../components/register/MealsDatabase';
import ProductDetail from '../components/database/ProductDetail';
import type { SavedProduct } from '../types';

export default function Database() {
  const [productId, setProductId] = useState<string | null>(null);
  const [products, setProducts] = useState<SavedProduct[]>([]);

  useEffect(() => {
    const loadProducts = () => setProducts(storageService.getProducts());
    loadProducts();
    window.addEventListener('storage-change', loadProducts);
    return () => window.removeEventListener('storage-change', loadProducts);
  }, []);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Mis alimentos y productos</h2>
        <span className="text-xs text-slate-500">{products.length} guardados</span>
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
