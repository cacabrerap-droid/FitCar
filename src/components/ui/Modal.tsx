import { useEffect, useCallback } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal = ({ open, onClose, title, children }: ModalProps) => {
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

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 flex items-center justify-center p-4 sm:p-6" onClick={onClose}>
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="px-6 pt-6 pb-3 flex items-center gap-2">
            <X className="w-5 h-5 text-slate-400 dark:text-slate-500" onClick={onClose} />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 flex-1">{title}</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-6 pb-2">{children}</div>
        </div>
      </div>
    </>
  );
};

export const SuccessToast = ({ message, onClose }: { message: string; onClose: () => void }) => (
  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/300 text-white shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-300">
    <CheckCircle2 className="w-5 h-5" />
    <span className="text-sm font-medium">{message}</span>
    <Button variant="ghost" size="sm" onClick={onClose} className="ml-2 w-8 h-8 p-0">
      <X className="w-4 h-4" />
    </Button>
  </div>
);
