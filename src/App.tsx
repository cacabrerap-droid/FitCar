import { useState, useCallback } from 'react';
import { useFoodEntries } from './hooks/useFoodEntries';
import { storageService } from './services/storageService';
import BottomNav from './components/layout/BottomNav';
import FloatingAddButton from './components/layout/FloatingAddButton';
import Home from './pages/Home';
import RegisterModal from './components/register/RegisterModal';
import Database from './pages/Database';
import Settings from './pages/Settings';
import ReviewConfirmation from './components/review/ReviewConfirmation';
import ProductDetail from './components/database/ProductDetail';
import type { Page, FoodItem, MealKey, DailyGoals, SavedProduct } from './types';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [registerMode, setRegisterMode] = useState<'photo' | 'dictation' | 'barcode' | 'database' | null>(null);
  const [review, setReview] = useState<{ analysis?: any; product?: any } | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
    date,
    setDate,
    goals,
    setGoals,
    meals,
    dailyTotals,
    remaining,
    addItem,
    removeItem,
    updateGrams,
  } = useFoodEntries();

  const onRegister = useCallback(() => setRegisterMode('photo'), []);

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
  }, []);

  const onAddToMeal = useCallback((_key: MealKey) => {
    setRegisterMode('photo');
  }, []);

  const onOpenSettings = useCallback(() => setSettingsOpen(true), []);

  const onGoalsChange = useCallback((g: DailyGoals) => {
    setGoals(g);
    storageService.saveGoals(g);
  }, [setGoals]);

  const onAddProductToMeal = useCallback((key: MealKey, item: FoodItem) => {
    addItem(key, item);
    setProductId(null);
    setPage('home');
  }, [addItem]);

  return (
    <div className="min-h-screen bg-bg text-slate-900 dark:text-slate-50 pb-32">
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
      <BottomNav page={page} setPage={setPage} onRegister={onRegister} />
      <FloatingAddButton onPress={onRegister} />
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
    </div>
  );
}
