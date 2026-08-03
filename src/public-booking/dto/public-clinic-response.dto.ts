import { Clinic, ClinicStatus } from '@prisma/client';

export type PublicBookingStatus = 'active' | 'disabled';

export class PublicClinicResponseDto {
  slug: string;
  name: string;
  shortDescription: string;
  supportPhone: string;
  supportEmail: string;
  address: string;
  hoursLabel: string;
  openDaysLabel: string;
  consultationDurationLabel: string;
  bookingStatus: PublicBookingStatus;

  constructor(clinic: Clinic) {
    this.slug = clinic.slug;
    this.name = clinic.name;
    this.shortDescription = clinic.shortDescription ?? '';
    this.supportPhone = clinic.phone ?? '';
    this.supportEmail = clinic.email ?? '';
    this.address = clinic.address ?? '';
    this.hoursLabel = formatHoursLabel(clinic.openTime, clinic.closeTime);
    this.openDaysLabel = formatOpenDaysLabel(clinic.openWeekdays);
    this.consultationDurationLabel = `Appointments are scheduled in ${clinic.slotDurationMinutes} minute blocks.`;
    this.bookingStatus =
      clinic.status === ClinicStatus.ACTIVE && clinic.bookingEnabled ? 'active' : 'disabled';
  }
}

const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

/** "09:00" -> "9:00 AM" */
function to12Hour(value: string): string {
  const [rawHours, minutes] = value.split(':');
  const hours = Number(rawHours);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${minutes} ${suffix}`;
}

function formatHoursLabel(openTime: string, closeTime: string): string {
  return `${to12Hour(openTime)} to ${to12Hour(closeTime)}`;
}

/** Collapses consecutive weekdays into a range, e.g. [1..6] -> "Monday to Saturday". */
function formatOpenDaysLabel(openWeekdays: number[]): string {
  const sorted = [...new Set(openWeekdays)].sort((a, b) => a - b);

  if (sorted.length === 0) {
    return 'Closed';
  }

  if (sorted.length === 7) {
    return 'Every day';
  }

  const isContiguous = sorted.every(
    (day, index) => index === 0 || day === sorted[index - 1] + 1,
  );

  if (isContiguous && sorted.length > 1) {
    return `${DAY_NAMES[sorted[0]]} to ${DAY_NAMES[sorted[sorted.length - 1]]}`;
  }

  return sorted.map((day) => DAY_NAMES[day]).join(', ');
}
