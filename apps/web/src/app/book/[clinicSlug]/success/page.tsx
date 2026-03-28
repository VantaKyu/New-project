import { BookingShell } from '@/components/booking/BookingShell';
import { ErrorState } from '@/components/booking/ErrorState';
import { SuccessState } from '@/components/booking/SuccessState';
import { getClinicPublicProfile } from '@/lib/api/booking';

type SuccessPageProps = {
  params: Promise<{
    clinicSlug: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function pickFirst(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SuccessPage({ params, searchParams }: SuccessPageProps) {
  const { clinicSlug } = await params;
  const query = await searchParams;
  const clinic = await getClinicPublicProfile(clinicSlug);

  if (!clinic) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4 py-10">
        <ErrorState
          title="Clinic not found"
          description="We could not load the clinic details for this confirmation page."
        />
      </main>
    );
  }

  const date = pickFirst(query.date);
  const time = pickFirst(query.time);
  const patientName = pickFirst(query.patientName);
  const reasonForVisit = pickFirst(query.reasonForVisit);
  const bookingReference = pickFirst(query.bookingReference);

  if (!date || !time || !patientName || !reasonForVisit || !bookingReference) {
    return (
      <BookingShell clinic={clinic}>
        <ErrorState
          title="Confirmation details are missing"
          description="The booking request may have expired from this session. Please return to the booking page and submit again."
        />
      </BookingShell>
    );
  }

  return (
    <BookingShell clinic={clinic}>
      <SuccessState
        clinic={clinic}
        date={date}
        time={time}
        patientName={patientName}
        reasonForVisit={reasonForVisit}
        bookingReference={bookingReference}
      />
    </BookingShell>
  );
}
