import { Camera, Mic, Barcode, Package } from 'lucide-react';
import PhotoInput from './PhotoInput';
import DictationInput from './DictationInput';
import BarcodeScanner from './BarcodeScanner';
import MealsDatabase from './MealsDatabase';
import type { SavedProduct } from '../../types';

type Mode = 'photo' | 'dictation' | 'barcode' | 'database';

interface RegisterModalProps {
  mode: Mode;
  onClose: () => void;
  onAnalysis: (analysis: any) => void;
  onProduct: (product: SavedProduct) => void;
}

export default function RegisterModal({ mode, onClose, onAnalysis, onProduct }: RegisterModalProps) {
  const modeConfigs: Record<Mode, { title: string; icon: React.ElementType; color: string }> = {
    photo: { title: 'Foto con IA', icon: Camera, color: 'bg-emerald-50 dark:bg-emerald-900/300' },
    dictation: { title: 'Dictado / Texto', icon: Mic, color: 'bg-blue-50 dark:bg-blue-900/300' },
    barcode: { title: 'Escáner de código de barras', icon: Barcode, color: 'bg-orange-50 dark:bg-orange-900/300' },
    database: { title: 'Mis alimentos y productos', icon: Package, color: 'bg-amber-50 dark:bg-amber-900/300' },
  };
  const cfg = modeConfigs[mode];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" onClick={onClose}>
      <div className="bg-black/40 backdrop-blur-sm w-full" onClick={(e) => e.stopPropagation()} />
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 pt-6 pb-3 flex items-center gap-2">
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 dark:text-slate-500 hover:bg-slate-200 transition-colors">
            <span className="text-[16px] leading-none">✕</span>
          </button>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 flex-1">{cfg.title}</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-6 pb-2">
          {mode === 'photo' && <PhotoInput onAnalysis={onAnalysis} />}
          {mode === 'dictation' && <DictationInput onAnalysis={onAnalysis} />}
          {mode === 'barcode' && <BarcodeScanner onProduct={onProduct} onAnalysis={onAnalysis} />}
          {mode === 'database' && <MealsDatabase onProduct={onProduct} />}
        </div>
      </div>
    </div>
  );
}
