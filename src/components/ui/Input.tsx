import { forwardRef, type ChangeEventHandler, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from './utils';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, placeholder, value, onChange, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 dark:text-slate-500 mb-1">{label}</label>}
      <input
        ref={ref}
        placeholder={placeholder}
        value={value == null ? '' : String(value)}
        onChange={onChange}
        className={cn('flex h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50', className)}
        {...props}
      />
    </div>
  ),
);
Input.displayName = 'Input';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label?: string;
  placeholder?: string;
  value?: string | number;
  rows?: number;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, placeholder, value, rows = 3, onChange, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 dark:text-slate-500 mb-1">{label}</label>}
      <textarea
        ref={ref}
        placeholder={placeholder}
        value={value == null ? '' : String(value)}
        onChange={onChange}
        className={cn('flex w-full min-h-[100px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500', className)}
        rows={rows}
        {...props}
      />
    </div>
  ),
);
Textarea.displayName = 'Textarea';
