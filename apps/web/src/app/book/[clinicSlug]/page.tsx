import { BookingExperience } from '@/components/booking/BookingExperience';
import { BookingShell } from '@/components/booking/BookingShell';
import { EmptyState } from '@/components/booking/EmptyState';
import { ErrorState } from '@/components/booking/ErrorState';
import { getClinicAvailability, getClinicPublicProfile } from '@/lib/api/booking';

type BookingPageProps = {
  params: Promise<{
    clinicSlug: string;
  }>;
};

export default async function BookingPage({ params }: BookingPageProps) {
  const { clinicSlug } = await params;
  const clinic = await getClinicPublicProfile(clinicSlug);

  if (!clinic) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4 py-10">
        <ErrorState
          title="Clinic not found"
          description="The booking link may be incorrect or no longer active. Check the clinic link and try again."
        />
      </main>
    );
  }

  if (clinic.bookingStatus === 'disabled') {
    return (
      <BookingShell clinic={clinic}>
        <EmptyState
          title="Online booking is currently unavailable"
          description="This clinic is not accepting public online appointments right now. Please contact the clinic directly for assistance."
          supportHref={`mailto:${clinic.supportEmail}`}
          supportLabel="Contact clinic"
        />
      </BookingShell>
    );
  }

  const availability = await getClinicAvailability(clinic.slug);

  return (
    <BookingShell clinic={clinic}>
      <BookingExperience clinic={clinic} availability={availability} />
    </BookingShell>
  );
}
