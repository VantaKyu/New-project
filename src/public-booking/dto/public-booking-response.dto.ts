type PublicBookingResponseInput = {
  bookingReference: string;
  appointmentId: string;
  clinicSlug: string;
  clinicName: string;
  selectedDate: string;
  selectedTimeLabel: string;
  patientFirstName: string;
  patientLastName: string;
  reasonForVisit: string;
};

export class PublicBookingResponseDto {
  bookingReference: string;
  appointmentId: string;
  clinicSlug: string;
  clinicName: string;
  selectedDate: string;
  selectedTimeLabel: string;
  patientFirstName: string;
  patientLastName: string;
  reasonForVisit: string;

  constructor(input: PublicBookingResponseInput) {
    this.bookingReference = input.bookingReference;
    this.appointmentId = input.appointmentId;
    this.clinicSlug = input.clinicSlug;
    this.clinicName = input.clinicName;
    this.selectedDate = input.selectedDate;
    this.selectedTimeLabel = input.selectedTimeLabel;
    this.patientFirstName = input.patientFirstName;
    this.patientLastName = input.patientLastName;
    this.reasonForVisit = input.reasonForVisit;
  }
}
