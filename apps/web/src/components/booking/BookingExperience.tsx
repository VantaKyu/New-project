'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { BookingProgress } from '@/components/booking/BookingProgress';
import { BookingSummaryCard } from '@/components/booking/BookingSummaryCard';
import { ClinicInfoCard } from '@/components/booking/ClinicInfoCard';
import { DateSelector } from '@/components/booking/DateSelector';
import { FAQSection } from '@/components/booking/FAQSection';
import { PatientDetailsForm } from '@/components/booking/PatientDetailsForm';
import { TimeSlotGrid } from '@/components/booking/TimeSlotGrid';
import { Button } from '@/components/ui/Button';
import { submitBooking } from '@/lib/api/booking';
import { DEFAULT_PATIENT_DETAILS } from '@/lib/constants';
import {
  BookingFormErrors,
  BookingPatientDetails,
  ClinicAvailabilityDay,
  ClinicPublicProfile,
} from '@/lib/types';
import { buildSuccessQuery, getAvailabilityForDate, validatePatientDetails } from '@/lib/utils';

type BookingExperienceProps = {
  clinic: ClinicPublicProfile;
  availability: ClinicAvailabilityDay[];
};

export function BookingExperience({ clinic, availability }: BookingExperienceProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [patientDetails, setPatientDetails] =
    useState<BookingPatientDetails>(DEFAULT_PATIENT_DETAILS);
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedDay = useMemo(
    () => getAvailabilityForDate(availability, selectedDate),
    [availability, selectedDate],
  );
  const selectedSlot = useMemo(
    () => selectedDay?.slots.find((slot) => slot.id === selectedSlotId) ?? null,
    [selectedDay, selectedSlotId],
  );

  function handleDateSelect(date: string) {
    setSelectedDate(date);
    setSelectedSlotId(null);
    setSubmitError(null);
    if (currentStep < 1) {
      setCurrentStep(1);
    }
  }

  function handleSlotSelect(slotId: string) {
    setSelectedSlotId(slotId);
    setSubmitError(null);
    if (currentStep < 2) {
      setCurrentStep(2);
    }
  }

  function handleDetailChange(field: keyof BookingPatientDetails, value: string) {
    setPatientDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function goToStep(step: number) {
    if (step === 1 && !selectedDate) {
      return;
    }

    if (step === 2 && (!selectedDate || !selectedSlotId)) {
      return;
    }

    if (step === 3) {
      const nextErrors = validatePatientDetails(patientDetails);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0 || !selectedDate || !selectedSlotId) {
        return;
      }
    }

    setCurrentStep(step);
  }

  function handleSubmit() {
    const nextErrors = validatePatientDetails(patientDetails);
    setErrors(nextErrors);

    if (!selectedDate || !selectedSlotId || Object.keys(nextErrors).length > 0) {
      setCurrentStep(2);
      return;
    }

    setSubmitError(null);

    startTransition(async () => {
      try {
        const result = await submitBooking({
          clinicSlug: clinic.slug,
          selectedDate,
          selectedSlotId,
          patientDetails,
        });

        const query = buildSuccessQuery({
          clinicName: result.clinicName,
          date: result.selectedDate,
          time: result.selectedTimeLabel,
          patientName: `${result.patientFirstName} ${result.patientLastName}`,
          reasonForVisit: result.reasonForVisit,
          bookingReference: result.bookingReference,
        });

        router.push(`/book/${clinic.slug}/success?${query}`);
      } catch (error) {
        setSubmitError(
          error instanceof Error ? error.message : 'Something went wrong while sending your booking.',
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      <ClinicInfoCard clinic={clinic} />
      <BookingProgress currentStep={currentStep} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_360px]">
        <div className="space-y-6">
          <DateSelector days={availability} selectedDate={selectedDate} onSelect={handleDateSelect} />
          <TimeSlotGrid day={selectedDay} selectedSlotId={selectedSlotId} onSelect={handleSlotSelect} />
          <PatientDetailsForm values={patientDetails} errors={errors} onChange={handleDetailChange} />
        </div>

        <div className="space-y-6">
          <BookingSummaryCard
            clinic={clinic}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            patientDetails={patientDetails}
          />
          <div className="rounded-[28px] border border-white/70 bg-white/95 p-5 shadow-soft">
            <h3 className="text-lg font-semibold text-text">Continue booking</h3>
            <p className="mt-1 text-sm text-muted">Complete each step in order. You can still go back and edit.</p>
            <div className="mt-5 flex flex-col gap-3">
              <Button variant="secondary" onClick={() => goToStep(0)}>
                Edit date
              </Button>
              <Button variant="secondary" onClick={() => goToStep(1)}>
                Edit time
              </Button>
              <Button variant="secondary" onClick={() => goToStep(2)}>
                Review details
              </Button>
              <Button onClick={() => goToStep(3)}>Prepare review</Button>
              <Button onClick={handleSubmit} disabled={isPending || currentStep < 3}>
                {isPending ? 'Submitting request...' : 'Confirm booking'}
              </Button>
            </div>
            {submitError ? <p className="mt-4 text-sm font-medium text-danger">{submitError}</p> : null}
            <p className="mt-4 text-xs leading-5 text-muted">
              By submitting, you agree that the clinic may contact you by phone or email regarding this appointment.
            </p>
          </div>
        </div>
      </div>

      <FAQSection />
    </div>
  );
}
