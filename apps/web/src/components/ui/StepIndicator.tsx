import { cn } from '@/lib/utils';

type StepIndicatorProps = {
  index: number;
  label: string;
  state: 'complete' | 'current' | 'upcoming';
};

export function StepIndicator({ index, label, state }: StepIndicatorProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold',
          state === 'complete' && 'border-accent bg-accent text-white',
          state === 'current' && 'border-accent-strong bg-accent-soft text-accent-strong',
          state === 'upcoming' && 'border-line bg-white text-muted',
        )}
        aria-hidden="true"
      >
        {state === 'complete' ? '✓' : index + 1}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-text">{label}</p>
        <p className="text-xs text-muted">
          {state === 'complete' ? 'Done' : state === 'current' ? 'Current step' : 'Upcoming'}
        </p>
      </div>
    </div>
  );
}
