import { TextareaHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  hasError?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, hasError, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'min-h-28 w-full rounded-2xl border bg-white px-4 py-3 text-sm text-text shadow-sm outline-none transition placeholder:text-slate-400 focus:border-accent-strong focus:ring-2 focus:ring-accent-soft',
        hasError ? 'border-danger' : 'border-line',
        className,
      )}
      {...props}
    />
  );
});
