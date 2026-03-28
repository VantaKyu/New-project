import { Card } from '@/components/ui/Card';
import { ClinicAvailabilityDay } from '@/lib/types';
import { cn } from '@/lib/utils';

type TimeSlotGridProps = {
  day: ClinicAvailabilityDay | null;
  selectedSlotId: string | null;
  onSelect: (slotId: string) => void;
};

export function TimeSlotGrid({ day, selectedSlotId, onSelect }: TimeSlotGridProps) {
  if (!day) {
    return (
      <Card>
        <h3 className="text-lg font-semibold text-text">Select a time</h3>
        <p className="mt-2 text-sm text-muted">Choose a date first to see available appointment slots.</p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-text">Select a time</h3>
        <p className="mt-1 text-sm text-muted">Booked slots are shown as unavailable so you can quickly pick the next opening.</p>
      </div>
      {day.slots.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 p-4 text-sm text-muted">
          No online slots are available for this date. Please choose another day.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {day.slots.map((slot) => {
            const isSelected = selectedSlotId === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                disabled={!slot.available}
                aria-pressed={isSelected}
                onClick={() => onSelect(slot.id)}
                className={cn(
                  'min-h-14 rounded-2xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 disabled:cursor-not-allowed',
                  isSelected && 'border-accent-strong bg-accent text-white shadow-card',
                  !isSelected && slot.available && 'border-line bg-white text-text hover:border-accent hover:bg-accent-soft',
                  !slot.available && 'border-dashed border-line bg-slate-100 text-muted opacity-70',
                )}
              >
                <span className="block">{slot.label}</span>
                <span className="mt-1 block text-xs font-medium opacity-90">
                  {slot.available ? 'Available' : 'Booked'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
