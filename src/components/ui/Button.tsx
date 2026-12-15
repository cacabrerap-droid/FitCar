import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from './utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'emerald' | 'protein' | 'carbs' | 'fat' | 'outline' | 'ghost' | 'danger' | 'emerald-light' | 'protein-light' | 'carbs-light' | 'fat-light';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth = false, loading = false, disabled, children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-2xl font-semibold transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none touch-callout-none user-select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
    
    const sizes: Record<string, string> = {
      sm: 'h-9 px-3 text-xs gap-1.5',
      md: 'h-11 px-4 text-sm gap-2',
      lg: 'h-12 px-6 text-base gap-2',
      icon: 'h-11 w-11 p-0',
    };

    const variants: Record<string, string> = {
      primary: 'bg-slate-900 text-white shadow-card hover:bg-slate-800 active:bg-slate-900/90 focus-visible:ring-slate-900/50',
      emerald: 'gradient-emerald text-white shadow-[0_4px_20px_-4px_rgb(16_185_129_/_0.4),_0_2px_8px_-2px_rgb(16_185_129_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-emerald-500/50',
      protein: 'gradient-protein text-white shadow-[0_4px_20px_-4px_rgb(59_130_246_/_0.4),_0_2px_8px_-2px_rgb(59_130_246_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-blue-500/50',
      carbs: 'gradient-carbs text-white shadow-[0_4px_20px_-4px_rgb(249_115_22_/_0.4),_0_2px_8px_-2px_rgb(249_115_22_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-orange-500/50',
      fat: 'gradient-fat text-white shadow-[0_4px_20px_-4px_rgb(245_158_11_/_0.4),_0_2px_8px_-2px_rgb(245_158_11_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-amber-500/50',
      outline: 'bg-white text-slate-700 border border-slate-200 shadow-card hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-slate-500/50',
      ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200 focus-visible:ring-slate-500/50',
      danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 active:bg-red-200 focus-visible:ring-red-500/50',
      'emerald-light': 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 active:bg-emerald-200 focus-visible:ring-emerald-500/50',
      'protein-light': 'bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 active:bg-blue-200 focus-visible:ring-blue-500/50',
      'carbs-light': 'bg-orange-50 text-orange-700 border border-orange-100 hover:bg-orange-100 active:bg-orange-200 focus-visible:ring-orange-500/50',
      'fat-light': 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100 active:bg-amber-200 focus-visible:ring-amber-500/50',
    };

    return (
      <button
        ref={ref}
        className={cn(base, sizes[size], variants[variant], fullWidth ? 'w-full' : '', className)}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" strokeWidth="3" />
          </svg>
        )}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'emerald' | 'protein' | 'carbs' | 'fat' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = 'default', size = 'md', children, 'aria-label': ariaLabel, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-2xl transition-all duration-150 touch-callout-none user-select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
    
    const sizes: Record<string, string> = {
      sm: 'h-9 w-9',
      md: 'h-11 w-11',
      lg: 'h-12 w-12',
    };

    const variants: Record<string, string> = {
      default: 'bg-white text-slate-600 border border-slate-200 shadow-card hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-slate-500/50',
      emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 active:bg-emerald-200 focus-visible:ring-emerald-500/50',
      protein: 'bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 active:bg-blue-200 focus-visible:ring-blue-500/50',
      carbs: 'bg-orange-50 text-orange-700 border border-orange-100 hover:bg-orange-100 active:bg-orange-200 focus-visible:ring-orange-500/50',
      fat: 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100 active:bg-amber-200 focus-visible:ring-amber-500/50',
      danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 active:bg-red-200 focus-visible:ring-red-500/50',
    };

    return (
      <button
        ref={ref}
        className={cn(base, sizes[size], variants[variant], className)}
        aria-label={ariaLabel}
        {...props}
      >
        {children}
      </button>
    );
  },
);
IconButton.displayName = 'IconButton';
