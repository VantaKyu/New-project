import {
  BookingSubmissionPayload,
  BookingSubmissionResult,
  ClinicAvailabilityDay,
  ClinicPublicProfile,
} from '@/lib/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

/** Shape of the API's error envelope (see src/common/filters/http-exception.filter.ts). */
type ApiErrorBody = {
  statusCode?: number;
  error?: string | string[];
};

async function readErrorMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (Array.isArray(body.error)) {
      return body.error.join(' ');
    }
    if (typeof body.error === 'string' && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Non-JSON error response; fall through to the generic message.
  }

  return fallback;
}

export async function listClinics(): Promise<ClinicPublicProfile[]> {
  const response = await fetch(`${API_BASE_URL}/public/clinics`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Unable to load clinics.'));
  }

  return response.json();
}

export async function getClinicPublicProfile(
  clinicSlug: string,
): Promise<ClinicPublicProfile | null> {
  const response = await fetch(
    `${API_BASE_URL}/public/clinics/${encodeURIComponent(clinicSlug)}`,
    { cache: 'no-store' },
  );

  // A missing clinic is an expected state, not a failure — the page renders "Clinic not found".
  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Unable to load this clinic.'));
  }

  return response.json();
}

export async function getClinicAvailability(
  clinicSlug: string,
): Promise<ClinicAvailabilityDay[]> {
  const response = await fetch(
    `${API_BASE_URL}/public/clinics/${encodeURIComponent(clinicSlug)}/availability?days=6`,
    { cache: 'no-store' },
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Unable to load available appointments.'));
  }

  return response.json();
}

export async function submitBooking(
  payload: BookingSubmissionPayload,
): Promise<BookingSubmissionResult> {
  const { patientDetails } = payload;

  const response = await fetch(
    `${API_BASE_URL}/public/clinics/${encodeURIComponent(payload.clinicSlug)}/appointments`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Slot ids returned by the availability endpoint are the ISO start instant.
        slotStartsAt: payload.selectedSlotId,
        firstName: patientDetails.firstName.trim(),
        lastName: patientDetails.lastName.trim(),
        email: patientDetails.email.trim(),
        mobileNumber: patientDetails.mobileNumber.trim(),
        dateOfBirth: patientDetails.dateOfBirth || undefined,
        reasonForVisit: patientDetails.reasonForVisit.trim(),
        notes: patientDetails.notes.trim() || undefined,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, 'Something went wrong while sending your booking.'),
    );
  }

  return response.json();
}
