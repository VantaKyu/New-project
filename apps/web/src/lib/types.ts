export type ClinicBookingStatus = 'active' | 'disabled' | 'not_found';

export type ClinicPublicProfile = {
  slug: string;
  name: string;
  shortDescription: string;
  supportPhone: string;
  supportEmail: string;
  address: string;
  hoursLabel: string;
  openDaysLabel: string;
  consultationDurationLabel: string;
  bookingStatus: Exclude<ClinicBookingStatus, 'not_found'>;
};

export type ClinicTimeSlot = {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  available: boolean;
};

export type ClinicAvailabilityDay = {
  date: string;
  label: string;
  weekday: string;
  available: boolean;
  slots: ClinicTimeSlot[];
};

export type BookingPatientDetails = {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  dateOfBirth: string;
  reasonForVisit: string;
  notes: string;
};

export type BookingDraft = {
  selectedDate: string | null;
  selectedSlotId: string | null;
  patientDetails: BookingPatientDetails;
};

export type BookingSubmissionPayload = {
  clinicSlug: string;
  selectedDate: string;
  selectedSlotId: string;
  patientDetails: BookingPatientDetails;
};

export type BookingSubmissionResult = {
  bookingReference: string;
  clinicSlug: string;
  clinicName: string;
  selectedDate: string;
  selectedTimeLabel: string;
  patientFirstName: string;
  patientLastName: string;
  reasonForVisit: string;
};

export type BookingFormErrors = Partial<Record<keyof BookingPatientDetails, string>>;
