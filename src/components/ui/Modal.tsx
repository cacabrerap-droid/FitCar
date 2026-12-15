import { useEffect, useCallback, ReactNode } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';
import { cn } from './utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'full';
  showCloseButton?: boolean;
}

export const Modal = ({ open, onClose, title, children, size = 'md', showCloseButton = true }: ModalProps) => {
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, handleKey]);

  if (!open) return null;

  const sizes: Record<string, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    full: 'max-w-2xl',
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end justify-center pb-safe-bottom"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div
          className={cn(
            'bg-white rounded-t-4xl shadow-2xl w-full',
            sizes[size],
            'max-h-[90vh] flex flex-col animate-slide-up'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 sticky top-0 bg-white z-10 rounded-t-4xl">
            <h2 id="modal-title" className="text-lg font-semibold text-slate-900">{title}</h2>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 active:scale-95 transition-all"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-4 pb-safe-bottom">
            {children}
          </div>
        </div>
      </div>
    </>
  );
};

export const BottomSheet = ({ open, onClose, title, children, size = 'md' }: ModalProps) => {
  // Alias for Modal with bottom sheet behavior
  return <Modal open={open} onClose={onClose} title={title} children={children} size={size} />;
};

export const SuccessToast = ({ message, onClose }: { message: string; onClose: () => void }) => (
  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-600 text-white shadow-[0_4px_20px_-4px_rgb(16_185_129_/_0.4)] animate-slide-up">
    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
    <span className="text-sm font-medium">{message}</span>
    <Button variant="ghost" size="sm" onClick={onClose} className="ml-2 p-1.5 text-white hover:bg-white/20" aria-label="Cerrar">
      <X className="w-4 h-4" />
    </Button>
  </div>
);

export const ErrorToast = ({ message, onClose }: { message: string; onClose: () => void }) => (
  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-red-600 text-white shadow-[0_4px_20px_-4px_rgb(239_68_68_/_0.4)] animate-slide-up">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="15" y1="9" x2="9" y2="15"></line>
      <line x1="9" y1="9" x2="15" y2="15"></line>
    </svg>
    <span className="text-sm font-medium">{message}</span>
    <Button variant="ghost" size="sm" onClick={onClose} className="ml-2 p-1.5 text-white hover:bg-white/20" aria-label="Cerrar">
      <X className="w-4 h-4" />
    </Button>
  </div>
);
