import { useMemo } from 'react';
import { Flame } from 'lucide-react';

interface CaloriesDonutProps {
  consumed: number;
  goal: number;
}

export default function CaloriesDonut({ consumed, goal }: CaloriesDonutProps) {
  const pct = useMemo(() => Math.min(goal > 0 ? consumed / goal : 0, 1), [consumed, goal]);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);
  const remaining = Math.max(0, goal - consumed);

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} stroke="#E2E8F0" strokeWidth="10" fill="none" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="#10B981"
          strokeWidth="10"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <Flame className="w-4 h-4 text-emerald-500 mt-1" />
        <span className="text-xl font-bold text-slate-900 dark:text-slate-50">{remaining}</span>
        <span className="text-xs text-slate-500 dark:text-slate-500">restantes</span>
      </div>
    </div>
  );
}
