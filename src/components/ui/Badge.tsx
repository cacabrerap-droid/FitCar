import { cn } from './utils';

export const Badge = ({ className, children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) => (
  <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800', className)} {...props}>
    {children}
  </span>
);
