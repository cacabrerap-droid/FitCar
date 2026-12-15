import { useState, useCallback, useEffect } from 'react';
import { useFoodEntries } from './hooks/useFoodEntries';
import { storageService } from './services/storageService';
import BottomNav from './components/layout/BottomNav';
import FloatingAddButton, { FabAction } from './components/layout/FloatingAddButton';
import Home from './pages/Home';
import RegisterModal from './components/register/RegisterModal';
import Database from './pages/Database';
import Settings from './pages/Settings';
import ReviewConfirmation from './components/review/ReviewConfirmation';
import ProductDetail from './components/database/ProductDetail';
import { SuccessToast, ErrorToast } from './components/ui/Modal';
import type { Page, FoodItem, MealKey, DailyGoals, SavedProduct } from './types';

type RegisterMode = 'photo' | 'dictation' | 'barcode' | 'database';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [registerMode, setRegisterMode] = useState<RegisterMode | null>(null);
  const [review, setReview] = useState<{ analysis?: any; product?: any } | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const {
    date,
    setDate,
    goals,
    setGoals,
    meals,
    dailyTotals,
    remaining,
    removeItem,
    updateGrams,
  } = useFoodEntries();

  useEffect(() => {
    const handleStorageChange = () => {
      setGoals(storageService.getGoals());
    };
    window.addEventListener('storage-change', handleStorageChange);
    return () => window.removeEventListener('storage-change', handleStorageChange);
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const onAnalysis = useCallback((analysis: any) => {
    setRegisterMode(null);
    setReview({ analysis });
  }, []);

  const onProduct = useCallback((product: SavedProduct) => {
    setRegisterMode(null);
    setReview({ product });
  }, []);

  const onConfirmReview = useCallback(() => {
    setReview(null);
    setPage('home');
    showToast('Comida agregada al diario');
  }, [showToast]);

  const onAddToMeal = useCallback((_key: MealKey) => {
    setRegisterMode('photo');
  }, []);

  const onOpenSettings = useCallback(() => setSettingsOpen(true), []);

  const onGoalsChange = useCallback((g: DailyGoals) => {
    setGoals(g);
    storageService.saveGoals(g);
    showToast('Metas actualizadas');
  }, [setGoals, showToast]);

  const onAddProductToMeal = useCallback((_key: MealKey, _item: FoodItem) => {
    setProductId(null);
    setPage('home');
  }, []);

  const handleFabAction = useCallback((action: FabAction) => {
    if (action === 'search') {
      setRegisterMode('database');
    } else if (action === 'voice') {
      setRegisterMode('dictation');
    } else {
      setRegisterMode(action);
    }
  }, []);

  return (
    <div className="min-h-screen bg-fitia-bg text-slate-900 pb-32">
      {page === 'home' && (
        <Home
          date={date}
          setDate={setDate}
          goals={goals}
          onOpenSettings={onOpenSettings}
          meals={meals}
          onAddToMeal={onAddToMeal}
          onRemoveItem={removeItem}
          onUpdateGrams={updateGrams}
          dailyTotals={dailyTotals}
          remaining={remaining}
        />
      )}
      
      {page === 'database' && <Database />}
      
      {page === 'settings' && (
        <Settings goals={goals} onGoalsChange={onGoalsChange} onClose={() => setSettingsOpen(false)} />
      )}

      {review && (
        <ReviewConfirmation
          analysis={review.analysis}
          product={review.product}
          onConfirm={onConfirmReview}
          onClose={() => setReview(null)}
        />
      )}

      {productId && (
        <ProductDetail
          productId={productId}
          onClose={() => setProductId(null)}
          onAddToMeal={onAddProductToMeal}
        />
      )}

      <BottomNav page={page} setPage={setPage} />
      <FloatingAddButton onAction={handleFabAction} disabled={registerMode !== null} />

      {registerMode && (
        <RegisterModal
          mode={registerMode}
          onClose={() => setRegisterMode(null)}
          onAnalysis={onAnalysis}
          onProduct={onProduct}
        />
      )}

      {settingsOpen && (
        <Settings goals={goals} onGoalsChange={onGoalsChange} onClose={() => setSettingsOpen(false)} />
      )}

      {toast && (
        toast.type === 'success' ? (
          <SuccessToast message={toast.message} onClose={() => setToast(null)} />
        ) : (
          <ErrorToast message={toast.message} onClose={() => setToast(null)} />
        )
      )}
    </div>
  );
}
