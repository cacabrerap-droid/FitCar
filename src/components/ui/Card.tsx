import { HTMLAttributes, forwardRef } from 'react';
import { cn } from './utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  radius?: 'lg' | 'xl' | '2xl' | '3xl';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', radius = '2xl', children, ...props }, ref) => {
    const variants: Record<string, string> = {
      default: 'bg-white shadow-card border border-slate-100',
      elevated: 'bg-white shadow-[0_4px_12px_-2px_rgb(0_0_0_/_0.08),_0_2px_4px_-2px_rgb(0_0_0_/_0.04)] border border-slate-100',
      outlined: 'bg-white border border-slate-200',
    };

    const paddings: Record<string, string> = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    };

    const radii: Record<string, string> = {
      lg: 'rounded-2xl',
      xl: 'rounded-2xl',
      '2xl': 'rounded-3xl',
      '3xl': 'rounded-4xl',
    };

    return (
      <div
        ref={ref}
        className={cn(variants[variant], paddings[padding], radii[radius], className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
Card.displayName = 'Card';
