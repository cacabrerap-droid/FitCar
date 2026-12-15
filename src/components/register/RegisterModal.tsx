import { useEffect } from 'react';
import { Modal } from '../ui/Modal';
import PhotoInput from './PhotoInput';
import DictationInput from './DictationInput';
import BarcodeScanner from './BarcodeScanner';
import MealsDatabase from './MealsDatabase';
import type { SavedProduct } from '../../types';

type Mode = 'photo' | 'dictation' | 'barcode' | 'database';

const MODE_CONFIG: Record<Mode, { title: string; icon: React.ReactNode; color: string }> = {
  photo: { title: 'Foto con IA', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>, color: 'emerald' },
  dictation: { title: 'Dictado / Texto', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="19" x2="8" y2="22"/><line x1="16" y1="19" x2="16" y2="22"/></svg>, color: 'protein' },
  barcode: { title: 'Escáner de código', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="3" y2="18"/><line x1="7" y1="6" x2="7" y2="18"/><line x1="11" y1="6" x2="11" y2="18"/><line x1="15" y1="6" x2="15" y2="18"/><line x1="19" y1="6" x2="19" y2="18"/><line x1="23" y1="6" x2="23" y2="18"/></svg>, color: 'carbs' },
  database: { title: 'Mis alimentos', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>, color: 'fat' },
};

interface RegisterModalProps {
  mode: Mode;
  onClose: () => void;
  onAnalysis: (analysis: any) => void;
  onProduct: (product: SavedProduct) => void;
}

export default function RegisterModal({ mode, onClose, onAnalysis, onProduct }: RegisterModalProps) {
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
