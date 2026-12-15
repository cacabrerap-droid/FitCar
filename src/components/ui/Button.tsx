import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from './utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'emerald' | 'protein' | 'carbs' | 'fat' | 'purple' | 'outline' | 'ghost' | 'danger' | 'emerald-light' | 'protein-light' | 'carbs-light' | 'fat-light' | 'purple-light';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth = false, loading = false, disabled, children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-2xl font-semibold transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none touch-callout-none user-select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg';
    
    const sizes: Record<string, string> = {
      sm: 'h-9 px-3 text-xs gap-1.5',
      md: 'h-11 px-4 text-sm gap-2',
      lg: 'h-12 px-6 text-base gap-2',
      icon: 'h-11 w-11 p-0',
    };

    const variants: Record<string, string> = {
      primary: 'bg-gradient-gold text-bg shadow-gold-glow hover:opacity-90 active:opacity-80 focus-visible:ring-gold/50',
      emerald: 'gradient-emerald text-white shadow-emerald-glow hover:opacity-90 active:opacity-80 focus-visible:ring-emerald-500/50',
      protein: 'gradient-protein text-white shadow-[0_4px_20px_-4px_rgb(59_130_246_/_0.4),_0_2px_8px_-2px_rgb(59_130_246_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-blue-500/50',
      carbs: 'gradient-carbs text-white shadow-[0_4px_20px_-4px_rgb(249_115_22_/_0.4),_0_2px_8px_-2px_rgb(249_115_22_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-orange-500/50',
      fat: 'gradient-fat text-white shadow-[0_4px_20px_-4px_rgb(245_158_11_/_0.4),_0_2px_8px_-2px_rgb(245_158_11_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-amber-500/50',
      purple: 'gradient-purple text-white shadow-[0_4px_20px_-4px_rgb(168_85_247_/_0.4),_0_2px_8px_-2px_rgb(168_85_247_/_0.2)] hover:opacity-90 active:opacity-80 focus-visible:ring-purple-500/50',
      outline: 'bg-card text-white border border-border hover:bg-surface-hover active:bg-surface focus-visible:ring-gold/50',
      ghost: 'bg-transparent text-gray-400 hover:bg-surface hover:text-white active:bg-surface/50 focus-visible:ring-gray-500/50',
      danger: 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 active:bg-red-500/40 focus-visible:ring-red-500/50',
      'emerald-light': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 active:bg-emerald-500/40 focus-visible:ring-emerald-500/50',
      'protein-light': 'bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30 active:bg-blue-500/40 focus-visible:ring-blue-500/50',
      'carbs-light': 'bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 active:bg-orange-500/40 focus-visible:ring-orange-500/50',
      'fat-light': 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 active:bg-amber-500/40 focus-visible:ring-amber-500/50',
      'purple-light': 'bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500/30 active:bg-purple-500/40 focus-visible:ring-purple-500/50',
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
  variant?: 'default' | 'emerald' | 'protein' | 'carbs' | 'fat' | 'purple' | 'danger' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = 'default', size = 'md', children, 'aria-label': ariaLabel, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-2xl transition-all duration-150 touch-callout-none user-select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg';
    
    const sizes: Record<string, string> = {
      sm: 'h-9 w-9',
      md: 'h-11 w-11',
      lg: 'h-12 w-12',
    };

    const variants: Record<string, string> = {
      default: 'bg-card text-gray-400 border border-border hover:bg-surface-hover active:bg-surface focus-visible:ring-gray-500/50',
      emerald: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 active:bg-emerald-500/40 focus-visible:ring-emerald-500/50',
      protein: 'bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30 active:bg-blue-500/40 focus-visible:ring-blue-500/50',
      carbs: 'bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 active:bg-orange-500/40 focus-visible:ring-orange-500/50',
      fat: 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 active:bg-amber-500/40 focus-visible:ring-amber-500/50',
      purple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500/30 active:bg-purple-500/40 focus-visible:ring-purple-500/50',
      gold: 'bg-gold/20 text-gold border border-gold/30 hover:bg-gold/30 active:bg-gold/40 focus-visible:ring-gold/50',
      danger: 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 active:bg-red-500/40 focus-visible:ring-red-500/50',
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