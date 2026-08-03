import { BookingPatientDetails, ClinicAvailabilityDay } from '@/lib/types';

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}

/**
 * Parse a "YYYY-MM-DD" string as a local date.
 *
 * `new Date('2026-03-23')` is parsed as UTC midnight and then rendered in the
 * viewer's timezone, which shows the previous day anywhere west of UTC.
 */
function parseLocalDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);

  if (!year || !month || !day) {
    return new Date(date);
  }

  return new Date(year, month - 1, day);
}

export function formatLongDate(date: string) {
  return new Intl.DateTimeFormat('en-SG', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parseLocalDate(date));
}

export function getAvailabilityForDate(days: ClinicAvailabilityDay[], date: string | null) {
  if (!date) {
    return null;
  }

  return days.find((day) => day.date === date) ?? null;
}

export function validatePatientDetails(values: BookingPatientDetails) {
  const errors: Partial<Record<keyof BookingPatientDetails, string>> = {};

  if (!values.firstName.trim()) {
    errors.firstName = 'Enter the patient first name.';
  }

  if (!values.lastName.trim()) {
    errors.lastName = 'Enter the patient last name.';
  }

  const mobile = values.mobileNumber.replace(/\s+/g, '');
  if (!mobile) {
    errors.mobileNumber = 'Enter a mobile number for updates.';
  } else if (mobile.length < 8) {
    errors.mobileNumber = 'Enter a valid mobile number.';
  }

  if (!values.email.trim()) {
    errors.email = 'Enter an email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = 'Select the patient date of birth.';
  }

  if (!values.reasonForVisit.trim()) {
    errors.reasonForVisit = 'Tell the clinic the main reason for the visit.';
  }

  return errors;
}

export function buildSuccessQuery(input: {
  clinicName: string;
  date: string;
  time: string;
  patientName: string;
  reasonForVisit: string;
  bookingReference: string;
}) {
  const params = new URLSearchParams();
  params.set('clinicName', input.clinicName);
  params.set('date', input.date);
  params.set('time', input.time);
  params.set('patientName', input.patientName);
  params.set('reasonForVisit', input.reasonForVisit);
  params.set('bookingReference', input.bookingReference);
  return params.toString();
}
