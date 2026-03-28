import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ClinicPublicProfile } from '@/lib/types';
import { formatLongDate } from '@/lib/utils';

type SuccessStateProps = {
  clinic: ClinicPublicProfile;
  date: string;
  time: string;
  patientName: string;
  reasonForVisit: string;
  bookingReference: string;
};

export function SuccessState({
  clinic,
  date,
  time,
  patientName,
  reasonForVisit,
  bookingReference,
}: SuccessStateProps) {
  return (
    <Card className="space-y-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-success">
        ✓
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-success">Booking received</p>
        <h2 className="text-3xl font-semibold text-text">Appointment request confirmed</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted">
          {clinic.name} has received the booking request for {patientName}. Keep your phone nearby in case the clinic reaches out.
        </p>
      </div>
      <dl className="grid gap-4 rounded-[24px] bg-slate-50 p-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Clinic</dt>
          <dd className="mt-1 font-semibold text-text">{clinic.name}</dd>
        </div>
        <div>
          <dt className="text-muted">Booking reference</dt>
          <dd className="mt-1 font-semibold text-text">{bookingReference}</dd>
        </div>
        <div>
          <dt className="text-muted">Date</dt>
          <dd className="mt-1 font-semibold text-text">{formatLongDate(date)}</dd>
        </div>
        <div>
          <dt className="text-muted">Time</dt>
          <dd className="mt-1 font-semibold text-text">{time}</dd>
        </div>
        <div>
          <dt className="text-muted">Reason for visit</dt>
          <dd className="mt-1 font-semibold text-text">{reasonForVisit}</dd>
        </div>
        <div>
          <dt className="text-muted">Support</dt>
          <dd className="mt-1 font-semibold text-text">{clinic.supportPhone}</dd>
        </div>
      </dl>
      <div className="rounded-2xl bg-accent-soft p-4 text-sm text-accent-strong">
        Please arrive 10 minutes early. If you need to make changes, contact the clinic directly at {clinic.supportPhone}.
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href={`/book/${clinic.slug}`} className="flex-1">
          <Button className="w-full">Book another appointment</Button>
        </Link>
        <Link href="/" className="flex-1">
          <Button variant="secondary" className="w-full">
            Back to clinic links
          </Button>
        </Link>
      </div>
    </Card>
  );
}
