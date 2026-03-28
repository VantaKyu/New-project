import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  hasError?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, hasError, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        'min-h-12 w-full rounded-2xl border bg-white px-4 py-3 text-sm text-text shadow-sm outline-none transition placeholder:text-slate-400 focus:border-accent-strong focus:ring-2 focus:ring-accent-soft',
        hasError ? 'border-danger' : 'border-line',
        className,
      )}
      {...props}
    />
  );
});
