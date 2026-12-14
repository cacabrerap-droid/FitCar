import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from './utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'emerald' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'default' | 'large';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', fullWidth = false, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-xl font-medium transition-all disabled:opacity-50 disabled:pointer-events-none touch-callout-none user-select-none';
    const sizes: Record<string, string> = {
      sm: 'h-8 px-2 text-xs',
      default: 'h-11 px-4 text-sm',
      large: 'h-12 px-6 text-sm',
    };
    const variants: Record<string, string> = {
      primary: 'bg-slate-900 text-white shadow-soft',
      emerald: 'bg-emerald-50 dark:bg-emerald-900/300 text-white shadow-soft',
      outline: 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 shadow-soft',
      ghost: 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 dark:text-slate-500 shadow-soft',
      danger: 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-100',
    };
    return (
      <button
        ref={ref}
        className={cn(base, sizes[size], variants[variant], fullWidth ? 'w-full' : '', className)}
        disabled={disabled}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
