import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type FieldMessageProps = HTMLAttributes<HTMLParagraphElement> & {
  tone?: 'default' | 'error';
};

export function FieldMessage({ className, tone = 'default', ...props }: FieldMessageProps) {
  return (
    <p
      className={cn(
        'text-xs leading-5',
        tone === 'default' ? 'text-muted' : 'font-medium text-danger',
        className,
      )}
      {...props}
    />
  );
}
