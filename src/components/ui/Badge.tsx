import { cn } from './utils';

export const Badge = ({ className, children, ...props }: { className?: string; children: React.ReactNode; [key: string]: any }) => (
  <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-border text-gray-400 bg-surface', className)} {...props}>
    {children}
  </span>
);