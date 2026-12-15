import { useEffect, useRef } from 'react';
import { Flame } from 'lucide-react';

interface CaloriesDonutProps {
  consumed: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export default function CaloriesDonut({ 
  consumed, 
  goal, 
  size = 120, 
  strokeWidth = 10,
  showLabel = true 
}: CaloriesDonutProps) {
  const svgRef = useRef<SVGCircleElement>(null);
  const pct = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);
  const remaining = Math.max(0, goal - consumed);

  useEffect(() => {
    if (svgRef.current) {
      svgRef.current.style.strokeDashoffset = String(offset);
    }
  }, [offset]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="emeraldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#F1F5F9"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          ref={svgRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#emeraldGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <Flame className="w-5 h-5 text-emerald-500 mb-1" />
          <span className="text-2xl font-extrabold text-slate-900">{remaining.toLocaleString('es-ES')}</span>
          <span className="text-xs font-medium text-slate-500">restantes</span>
        </div>
      )}
    </div>
  );
}
