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
      default: 'bg-card shadow-card border border-border',
      elevated: 'bg-gradient-card shadow-elevated border border-border',
      outlined: 'bg-card border border-border',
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