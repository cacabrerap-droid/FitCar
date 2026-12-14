import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface DateSelectorProps {
  date: string;
  onChange: (date: string) => void;
}

const dayNames: Record<string, string> = {
  Sun: 'Dom', Mon: 'Lun', Tue: 'Mar', Wed: 'Mié', Thu: 'Jue', Fri: 'Vie', Sat: 'Sáb',
};

export default function DateSelector({ date, onChange }: DateSelectorProps) {
  const d = new Date(date + 'T00:00:00');
  const shift = (days: number) => {
    const next = new Date(d);
    next.setDate(d.getDate() + days);
    onChange(next.toISOString().slice(0, 10));
  };
  const label = `${dayNames[d.toDateString().slice(0, 3) || 'Sun']}, ${d.getDate()} de ${d.toLocaleString('es-ES', { month: 'short' })}`;

  return (
    <div className="flex items-center justify-between px-2">
      <Button variant="outline" size="sm" onClick={() => shift(-1)} className="w-9 h-9 p-0">
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <div className="flex-1 px-2">
        <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">{label}</span>
        <span className="block text-lg font-bold text-slate-900 dark:text-slate-50">{date}</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => shift(1)} className="w-9 h-9 p-0">
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  );
}
