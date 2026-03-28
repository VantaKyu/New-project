import {
  ClinicAvailabilityDay,
  ClinicPublicProfile,
  ClinicTimeSlot,
} from '@/lib/types';

function createSlots(values: Array<{ label: string; available: boolean }>) {
  return values.map<ClinicTimeSlot>((value, index) => {
    const [startTime, endTime] = value.label.split(' - ');
    return {
      id: `slot-${index + 1}-${startTime.replace(':', '')}`,
      label: value.label,
      startTime,
      endTime,
      available: value.available,
    };
  });
}

export const clinicProfiles: ClinicPublicProfile[] = [
  {
    slug: 'harbor-family-clinic',
    name: 'Harbor Family Clinic',
    shortDescription:
      'General consultations for adults and children, with same-week appointments and a calm walk-in friendly environment.',
    supportPhone: '+65 6123 4567',
    supportEmail: 'help@harborfamilyclinic.example',
    address: '18 Harbour Street, Singapore 018989',
    hoursLabel: '8:30 AM to 6:30 PM',
    openDaysLabel: 'Monday to Saturday',
    consultationDurationLabel: 'Most visits take around 20 to 30 minutes.',
    bookingStatus: 'active',
  },
  {
    slug: 'northshore-wellness',
    name: 'Northshore Wellness Clinic',
    shortDescription:
      'Primary care and preventive appointments with limited weekday public booking windows.',
    supportPhone: '+65 6333 9012',
    supportEmail: 'support@northshorewellness.example',
    address: '52 Bayside Avenue, Singapore 098221',
    hoursLabel: '9:00 AM to 5:00 PM',
    openDaysLabel: 'Monday to Friday',
    consultationDurationLabel: 'Appointments are scheduled in 30 minute blocks.',
    bookingStatus: 'disabled',
  },
];

export const clinicAvailabilityBySlug: Record<string, ClinicAvailabilityDay[]> = {
  'harbor-family-clinic': [
    {
      date: '2026-03-23',
      label: 'Today',
      weekday: 'Mon',
      available: true,
      slots: createSlots([
        { label: '09:00 - 09:30', available: true },
        { label: '09:30 - 10:00', available: false },
        { label: '10:00 - 10:30', available: true },
        { label: '10:30 - 11:00', available: true },
        { label: '01:00 - 01:30', available: false },
        { label: '01:30 - 02:00', available: true },
      ]),
    },
    {
      date: '2026-03-24',
      label: 'Tomorrow',
      weekday: 'Tue',
      available: true,
      slots: createSlots([
        { label: '09:00 - 09:30', available: true },
        { label: '09:30 - 10:00', available: true },
        { label: '10:00 - 10:30', available: false },
        { label: '11:00 - 11:30', available: true },
        { label: '02:00 - 02:30', available: true },
        { label: '02:30 - 03:00', available: false },
      ]),
    },
    {
      date: '2026-03-25',
      label: 'Mar 25',
      weekday: 'Wed',
      available: false,
      slots: [],
    },
    {
      date: '2026-03-26',
      label: 'Mar 26',
      weekday: 'Thu',
      available: true,
      slots: createSlots([
        { label: '08:30 - 09:00', available: true },
        { label: '09:00 - 09:30', available: true },
        { label: '09:30 - 10:00', available: false },
        { label: '03:00 - 03:30', available: true },
        { label: '03:30 - 04:00', available: true },
        { label: '04:00 - 04:30', available: false },
      ]),
    },
    {
      date: '2026-03-27',
      label: 'Mar 27',
      weekday: 'Fri',
      available: true,
      slots: createSlots([
        { label: '09:00 - 09:30', available: true },
        { label: '10:00 - 10:30', available: true },
        { label: '11:00 - 11:30', available: true },
        { label: '01:30 - 02:00', available: false },
        { label: '02:00 - 02:30', available: true },
        { label: '02:30 - 03:00', available: true },
      ]),
    },
    {
      date: '2026-03-28',
      label: 'Mar 28',
      weekday: 'Sat',
      available: true,
      slots: createSlots([
        { label: '09:00 - 09:30', available: true },
        { label: '09:30 - 10:00', available: true },
        { label: '10:00 - 10:30', available: false },
        { label: '10:30 - 11:00', available: true },
      ]),
    },
  ],
  'northshore-wellness': [],
};
