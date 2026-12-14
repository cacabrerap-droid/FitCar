interface MacroBarProps {
  label: string;
  value: number;
  goal: number;
  color: 'emerald' | 'protein' | 'carbs' | 'fat';
  unit?: string;
}

const COLORS: Record<string, string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-900/300',
  protein: 'bg-blue-50 dark:bg-blue-900/300',
  carbs: 'bg-orange-50 dark:bg-orange-900/300',
  fat: 'bg-amber-50 dark:bg-amber-900/300',
};

export default function MacroBar({ label, value, goal, color, unit = 'g' }: MacroBarProps) {
  const pct = goal > 0 ? Math.min(value / goal, 1) : 0;
  return (
    <div className="w-full">
      <div className="flex justify-between mb-1">
        <span className="text-sm text-slate-600 dark:text-slate-400 dark:text-slate-500">{label}</span>
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">{value}{unit} / {goal}{unit}</span>
      </div>
      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700/50">
        <div className={`h-full ${COLORS[color]} rounded-full transition-all duration-500`} style={{ width: `${pct * 100}%` }} />
      </div>
    </div>
  );
}
