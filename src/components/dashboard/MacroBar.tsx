import { cn } from '../ui/utils';

interface MacroBarProps {
  label: string;
  value: number;
  goal: number;
  color: 'emerald' | 'protein' | 'carbs' | 'fat';
  unit?: string;
  showPercentage?: boolean;
  compact?: boolean;
}

const COLOR_CLASSES: Record<string, { bg: string; bar: string; text: string }> = {
  emerald: { bg: 'bg-emerald-50', bar: 'bg-emerald-500', text: 'text-emerald-700' },
  protein: { bg: 'bg-blue-50', bar: 'bg-blue-500', text: 'text-blue-700' },
  carbs: { bg: 'bg-orange-50', bar: 'bg-orange-500', text: 'text-orange-700' },
  fat: { bg: 'bg-amber-50', bar: 'bg-amber-500', text: 'text-amber-700' },
};

export default function MacroBar({ 
  label, 
  value, 
  goal, 
  color, 
  unit = 'g',
  showPercentage = true,
  compact = false 
}: MacroBarProps) {
  const pct = goal > 0 ? Math.min(value / goal, 1) : 0;
  const colors = COLOR_CLASSES[color];

  return (
    <div className={cn('w-full', compact && 'space-y-1.5', !compact && 'space-y-2')}>
      <div className="flex items-center justify-between">
        <span className={cn('text-xs font-semibold uppercase tracking-wider', colors.text)}>
          {label}
        </span>
        <span className="text-sm font-bold text-slate-900">
          {value.toLocaleString('es-ES')}{unit} / {goal.toLocaleString('es-ES')}{unit}
          {showPercentage && ` (${Math.round(pct * 100)}%)`}
        </span>
      </div>
      <div className={cn('w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50', compact && 'h-1.5')}>
        <div
          className={cn(colors.bar, 'h-full rounded-full transition-all duration-1000 ease-out')}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}
