import { useState, useRef, useEffect } from 'react';
import { Plus, Camera, Mic, Barcode, Search, X } from 'lucide-react';
import { Button, IconButton } from '../ui/Button';
import { Card } from '../ui/Card';
import { cn } from '../ui/utils';

export type FabAction = 'photo' | 'voice' | 'barcode' | 'search';

interface FloatingAddButtonProps {
  onAction: (action: FabAction) => void;
  disabled?: boolean;
}

const FAB_ACTIONS: { action: FabAction; label: string; icon: React.ReactNode; color: string; bg: string }[] = [
  { action: 'photo', label: 'Foto', icon: <Camera className="w-6 h-6" />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { action: 'voice', label: 'Voz', icon: <Mic className="w-6 h-6" />, color: 'text-blue-600', bg: 'bg-blue-50' },
  { action: 'barcode', label: 'Código', icon: <Barcode className="w-6 h-6" />, color: 'text-orange-600', bg: 'bg-orange-50' },
  { action: 'search', label: 'Buscar', icon: <Search className="w-6 h-6" />, color: 'text-amber-600', bg: 'bg-amber-50' },
];

export default function FloatingAddButton({ onAction, disabled = false }: FloatingAddButtonProps) {
  const [open, setOpen] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (open && fabRef.current && !fabRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const toggleMenu = () => {
    if (disabled) return;
    setOpen(!open);
  };

  const handleAction = (action: FabAction) => {
    setOpen(false);
    onAction(action);
  };

  return (
    <div ref={fabRef} className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50" style={{ bottom: 'calc(env(safe-area-inset-bottom) + 88px)' }}>
      {/* FAB Menu */}
      <div className={cn(
        'absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 invisible scale-95 transition-all duration-200',
        open && 'opacity-100 visible scale-100'
      )} style={{ zIndex: 100 }}>
        <Card variant="elevated" padding="sm" radius="3xl" className="flex gap-2">
          {FAB_ACTIONS.map(({ action, label, icon, color, bg }) => (
            <IconButton
              key={action}
              variant={bg.replace('bg-', '') as 'emerald' | 'protein' | 'carbs' | 'fat'}
              size="md"
              onClick={() => handleAction(action)}
              aria-label={label}
              className="flex flex-col items-center justify-center gap-1 px-1"
            >
              <span className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', color)}>
                {icon}
              </span>
              <span className="text-[10px] font-semibold text-slate-700">{label}</span>
            </IconButton>
          ))}
        </Card>
        <div className="w-3 h-3 bg-white rotate-45 -translate-x-1/2 left-1/2 absolute bottom-[-6px] border-b border-r border-slate-100" />
      </div>

      {/* Main FAB Button */}
      <Button
        variant="emerald"
        size="icon"
        onClick={toggleMenu}
        disabled={disabled}
        aria-label={open ? 'Cerrar menú de agregar' : 'Agregar comida'}
        className="shadow-[0_4px_20px_-4px_rgb(16_185_129_/_0.4),_0_2px_8px_-2px_rgb(16_185_129_/_0.2)] active:scale-[0.92] transition-transform"
      >
        {open ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
      </Button>
    </div>
  );
}
