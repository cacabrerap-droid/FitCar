import { useState, useCallback, useEffect } from 'react';
import { useFoodEntries } from './hooks/useFoodEntries';
import { storageService } from './services/storageService';
import BottomNav from './components/layout/BottomNav';
import FloatingAddButton, { FabAction } from './components/layout/FloatingAddButton';
import Home from './pages/Home';
import Database from './pages/Database';
import Settings from './pages/Settings';
import ReviewConfirmation from './components/review/ReviewConfirmation';
import ProductDetail from './components/database/ProductDetail';
import RecipeBuilder from './components/database/RecipeBuilder';
import VoiceTab from './pages/VoiceTab';
import ProgressTab from './pages/ProgressTab';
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
  const [showRecipeBuilder, setShowRecipeBuilder] = useState(false);
  const [showInputMethods, setShowInputMethods] = useState(false);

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
    setShowInputMethods(false);
    setReview({ analysis });
  }, []);

  const onProduct = useCallback((product: SavedProduct) => {
    setRegisterMode(null);
    setShowInputMethods(false);
    setReview({ product });
  }, []);

  const onConfirmReview = useCallback(() => {
    setReview(null);
    setPage('home');
    showToast('Comida agregada al diario');
  }, [showToast]);

  const onAddToMeal = useCallback((_key: MealKey) => {
    setShowInputMethods(true);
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

  const openRecipeBuilder = useCallback(() => {
    setShowInputMethods(false);
    setShowRecipeBuilder(true);
  }, []);

  const onRecipeSaved = useCallback((recipe: FoodItem) => {
    const { addItem } = useFoodEntries();
    addItem('lunch', recipe);
    setShowRecipeBuilder(false);
    showToast('Receta guardada y agregada al almuerzo');
  }, [showToast]);

  const handleFabAction = useCallback((action: FabAction) => {
    if (action === 'search') {
      setRegisterMode('database');
    } else if (action === 'voice') {
      setRegisterMode('dictation');
    } else if (action === 'recipe') {
      openRecipeBuilder();
    } else {
      setRegisterMode(action);
    }
  }, [openRecipeBuilder]);

  const renderPage = () => {
    switch (page) {
      case 'home':
        return (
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
        );
      case 'voice':
        return <VoiceTab onAnalysis={onAnalysis} />;
      case 'social':
        return (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-bold text-white">Social</h2>
            <p className="text-gray-400">Próximamente: comparte tu progreso y compite con amigos</p>
          </div>
        );
      case 'progress':
        return <ProgressTab />;
      case 'coach':
        return (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-bold text-white">Coach IA</h2>
            <p className="text-gray-400">Próximamente: recomendaciones personalizadas basadas en tus datos</p>
          </div>
        );
      case 'database':
        return <Database onCreateRecipe={openRecipeBuilder} />;
      case 'settings':
        return (
          <Settings goals={goals} onGoalsChange={onGoalsChange} onClose={() => setSettingsOpen(false)} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text-primary pb-32">
      {renderPage()}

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

      {showInputMethods && (
        <InputMethodsSheet
          onClose={() => setShowInputMethods(false)}
          onSelect={(mode) => {
            setShowInputMethods(false);
            setRegisterMode(mode);
          }}
        />
      )}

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

      {showRecipeBuilder && (
        <RecipeBuilder
          onClose={() => setShowRecipeBuilder(false)}
          onSave={onRecipeSaved}
        />
      )}
    </div>
  );
}

// Input Methods Sheet Component
import { Camera, Mic, Search, Barcode, X, BookOpen } from 'lucide-react';
import { Card } from './components/ui/Card';
import { cn } from './components/ui/utils';

const INPUT_METHODS = [
  { id: 'database', label: 'Buscar', icon: Search, color: 'text-gold', bg: 'bg-gold-light/20' },
  { id: 'dictation', label: 'Voz', icon: Mic, color: 'text-emerald', bg: 'bg-emerald-light/20' },
  { id: 'photo', label: 'Foto', icon: Camera, color: 'text-protein', bg: 'bg-protein/20' },
  { id: 'barcode', label: 'Escáner', icon: Barcode, color: 'text-carbs', bg: 'bg-carbs/20' },
  { id: 'recipe', label: 'Receta', icon: BookOpen, color: 'text-fat', bg: 'bg-fat/20' },
] as const;

function InputMethodsSheet({ onClose, onSelect }: { onClose: () => void; onSelect: (mode: RegisterMode) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end pb-safe-bottom" onClick={onClose}>
      <div className="bg-black/40 backdrop-blur-sm w-full" onClick={onClose} />
      <div className="w-full animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <Card variant="elevated" padding="lg" radius="3xl" className="border-t-0 border-border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">¿Cómo quieres registrar?</h3>
            <button onClick={onClose} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {INPUT_METHODS.map(({ id, label, icon: Icon, color, bg }) => (
              <button
                key={id}
                onClick={() => onSelect(id as RegisterMode)}
                className={cn(
                  'flex flex-col items-center gap-2 p-4 rounded-2xl border border-border',
                  'hover:bg-surface-hover active:scale-[0.98] transition-all',
                  bg, color
                )}
                aria-label={label}
              >
                <span className="w-12 h-12 rounded-xl flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </span>
                <span className="text-xs font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// Register Modal Component
import { Modal } from './components/ui/Modal';
import PhotoInput from './components/register/PhotoInput';
import DictationInput from './components/register/DictationInput';
import BarcodeScanner from './components/register/BarcodeScanner';
import MealsDatabase from './components/register/MealsDatabase';

const MODE_CONFIG: Record<RegisterMode, { title: string; icon: React.ReactNode; color: string }> = {
  photo: { title: 'Foto con IA', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>, color: 'emerald' },
  dictation: { title: 'Dictado / Texto', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="19" x2="8" y2="22"/><line x1="16" y1="19" x2="16" y2="22"/></svg>, color: 'protein' },
  barcode: { title: 'Escáner de código', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="3" y2="18"/><line x1="7" y1="6" x2="7" y2="18"/><line x1="11" y1="6" x2="11" y2="18"/><line x1="15" y1="6" x2="15" y2="18"/><line x1="19" y1="6" x2="19" y2="18"/><line x1="23" y1="6" x2="23" y2="18"/></svg>, color: 'carbs' },
  database: { title: 'Mis alimentos', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>, color: 'fat' },
};

function RegisterModal({ mode, onClose, onAnalysis, onProduct }: { mode: RegisterMode; onClose: () => void; onAnalysis: (analysis: any) => void; onProduct: (product: SavedProduct) => void }) {
  const config = MODE_CONFIG[mode];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <Modal
      open
      onClose={onClose}
      title={config.title}
      size="full"
      showCloseButton
    >
      <div className="flex-1 overflow-y-auto p-4 pb-safe-bottom">
        {mode === 'photo' && <PhotoInput onAnalysis={onAnalysis} />}
        {mode === 'dictation' && <DictationInput onAnalysis={onAnalysis} />}
        {mode === 'barcode' && <BarcodeScanner onProduct={onProduct} onAnalysis={onAnalysis} />}
        {mode === 'database' && <MealsDatabase onProduct={onProduct} />}
      </div>
    </Modal>
  );
}