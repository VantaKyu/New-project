import { Card } from '@/components/ui/Card';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { BOOKING_STEPS } from '@/lib/constants';

type BookingProgressProps = {
  currentStep: number;
};

export function BookingProgress({ currentStep }: BookingProgressProps) {
  return (
    <Card className="sticky top-4 z-10 bg-white/90">
      <div className="grid gap-4 md:grid-cols-4">
        {BOOKING_STEPS.map((step, index) => (
          <StepIndicator
            key={step}
            index={index}
            label={step}
            state={index < currentStep ? 'complete' : index === currentStep ? 'current' : 'upcoming'}
          />
        ))}
      </div>
    </Card>
  );
}
