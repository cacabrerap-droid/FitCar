import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '../ui/Button';

interface DateSelectorProps {
  date: string;
  onChange: (date: string) => void;
  minDate?: string;
  maxDate?: string;
}

export default function DateSelector({ date, onChange, minDate, maxDate }: DateSelectorProps) {
  const d = new Date(date + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const shift = (days: number) => {
    const next = new Date(d);
    next.setDate(d.getDate() + days);
    const nextStr = next.toISOString().slice(0, 10);
    
    if (minDate && nextStr < minDate) return;
    if (maxDate && nextStr > maxDate) return;
    
    onChange(nextStr);
  };

  const isToday = d.getTime() === today.getTime();
  const dayName = d.toLocaleDateString('es-ES', { weekday: 'short' });
  const dayNum = d.getDate();
  const monthName = d.toLocaleDateString('es-ES', { month: 'short' });

  return (
    <div className="flex items-center justify-between px-2">
      <IconButton variant="default" size="sm" onClick={() => shift(-1)} aria-label="Día anterior" disabled={minDate && date <= minDate}>
        <ChevronLeft className="w-5 h-5" />
      </IconButton>
      
      <div className="flex-1 px-2 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider capitalize">
            {dayName === 'jue' ? 'jue.' : dayName === 'sáb' ? 'sáb.' : dayName === 'dom' ? 'dom.' : dayName}
          </span>
          <span className="text-lg font-bold text-slate-900">{dayNum}</span>
          <span className="text-sm font-medium text-slate-500 capitalize">{monthName}</span>
        </div>
        {isToday && (
          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Hoy
          </span>
        )}
      </div>
      
      <IconButton variant="default" size="sm" onClick={() => shift(1)} aria-label="Día siguiente" disabled={maxDate && date >= maxDate}>
        <ChevronRight className="w-5 h-5" />
      </IconButton>
    </div>
  );
}
