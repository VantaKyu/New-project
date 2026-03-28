import { clinicAvailabilityBySlug, clinicProfiles } from '@/lib/mock-data';
import {
  BookingSubmissionPayload,
  BookingSubmissionResult,
  ClinicAvailabilityDay,
  ClinicPublicProfile,
} from '@/lib/types';

async function delay(ms = 250) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getClinicPublicProfile(
  clinicSlug: string,
): Promise<ClinicPublicProfile | null> {
  await delay(180);
  return clinicProfiles.find((clinic) => clinic.slug === clinicSlug) ?? null;
}

export async function getClinicAvailability(
  clinicSlug: string,
): Promise<ClinicAvailabilityDay[]> {
  await delay(220);
  return clinicAvailabilityBySlug[clinicSlug] ?? [];
}

export async function submitBooking(
  payload: BookingSubmissionPayload,
): Promise<BookingSubmissionResult> {
  await delay(900);

  const clinic = clinicProfiles.find((item) => item.slug === payload.clinicSlug);
  const day = (clinicAvailabilityBySlug[payload.clinicSlug] ?? []).find(
    (item) => item.date === payload.selectedDate,
  );
  const slot = day?.slots.find((item) => item.id === payload.selectedSlotId);

  if (!clinic || !day || !slot) {
    throw new Error('Unable to complete booking with the current mock data.');
  }

  return {
    bookingReference: `BK-${Math.random().toString().slice(2, 8)}`,
    clinicSlug: clinic.slug,
    clinicName: clinic.name,
    selectedDate: day.date,
    selectedTimeLabel: slot.label,
    patientFirstName: payload.patientDetails.firstName.trim(),
    patientLastName: payload.patientDetails.lastName.trim(),
    reasonForVisit: payload.patientDetails.reasonForVisit.trim(),
  };
}
