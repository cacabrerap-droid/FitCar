import { type HTMLAttributes } from 'react';
import { cn } from './utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export const Card = ({ className, padded = true, ...props }: CardProps) => {
  return (
    <div
      className={cn('bg-white dark:bg-slate-900 rounded-2xl shadow-card border border-slate-100 dark:border-slate-700', padded ? 'p-4' : '', className)}
      {...props}
    />
  );
};
