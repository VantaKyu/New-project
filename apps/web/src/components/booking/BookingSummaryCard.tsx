import { Card } from '@/components/ui/Card';
import { BookingPatientDetails, ClinicPublicProfile, ClinicTimeSlot } from '@/lib/types';
import { formatLongDate } from '@/lib/utils';

type BookingSummaryCardProps = {
  clinic: ClinicPublicProfile;
  selectedDate: string | null;
  selectedSlot: ClinicTimeSlot | null;
  patientDetails: BookingPatientDetails;
};

export function BookingSummaryCard({
  clinic,
  selectedDate,
  selectedSlot,
  patientDetails,
}: BookingSummaryCardProps) {
  return (
    <Card className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-text">Review your booking</h3>
        <p className="mt-1 text-sm text-muted">
          Check the appointment details before sending the request to the clinic.
        </p>
      </div>
      <dl className="space-y-4 text-sm">
        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
          <dt className="text-muted">Clinic</dt>
          <dd className="text-right font-semibold text-text">{clinic.name}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
          <dt className="text-muted">Date</dt>
          <dd className="text-right font-semibold text-text">
            {selectedDate ? formatLongDate(selectedDate) : 'Not selected'}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
          <dt className="text-muted">Time</dt>
          <dd className="text-right font-semibold text-text">{selectedSlot?.label ?? 'Not selected'}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
          <dt className="text-muted">Patient</dt>
          <dd className="text-right font-semibold text-text">
            {[patientDetails.firstName, patientDetails.lastName].filter(Boolean).join(' ') || 'Not entered'}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Reason</dt>
          <dd className="text-right font-semibold text-text">{patientDetails.reasonForVisit || 'Not entered'}</dd>
        </div>
      </dl>
      <div className="rounded-2xl bg-accent-soft p-4 text-sm text-accent-strong">
        Please arrive 10 minutes early and keep your phone nearby in case the clinic needs to contact you.
      </div>
    </Card>
  );
}
