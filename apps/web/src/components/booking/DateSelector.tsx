import { Card } from '@/components/ui/Card';
import { ClinicAvailabilityDay } from '@/lib/types';
import { cn } from '@/lib/utils';

type DateSelectorProps = {
  days: ClinicAvailabilityDay[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
};

export function DateSelector({ days, selectedDate, onSelect }: DateSelectorProps) {
  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-text">Select a date</h3>
        <p className="mt-1 text-sm text-muted">Available dates are shown first. Fully booked dates remain visible.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {days.map((day) => {
          const isSelected = selectedDate === day.date;
          const isDisabled = !day.available;

          return (
            <button
              key={day.date}
              type="button"
              disabled={isDisabled}
              aria-pressed={isSelected}
              onClick={() => onSelect(day.date)}
              className={cn(
                'min-h-24 rounded-3xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 disabled:cursor-not-allowed',
                isSelected && 'border-accent-strong bg-accent-soft shadow-card',
                !isSelected && !isDisabled && 'border-line bg-white hover:border-accent hover:bg-slate-50',
                isDisabled && 'border-dashed border-line bg-slate-100 text-muted opacity-75',
              )}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{day.weekday}</p>
              <p className="mt-2 text-base font-semibold text-text">{day.label}</p>
              <p className="mt-2 text-xs text-muted">{day.available ? 'Slots available' : 'Unavailable'}</p>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
