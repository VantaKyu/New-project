/**
 * Availability derivation for the public booking site.
 *
 * The schema has no scheduling model: clinics store a booking window
 * (open weekdays, open/close time, slot length) and availability is computed
 * from that window minus the appointments already on the books.
 *
 * Times are server-local wall clock. There is deliberately no timezone handling;
 * see the "Known limitations" section of the README.
 */

export type ClinicBookingConfig = {
  openWeekdays: number[]; // 0 = Sunday .. 6 = Saturday
  openTime: string; // "HH:mm"
  closeTime: string; // "HH:mm"
  slotDurationMinutes: number;
};

export type BusyInterval = {
  startsAt: Date;
  endsAt: Date;
};

export type DerivedSlot = {
  id: string; // ISO start instant, doubles as the booking identifier
  label: string; // "09:00 - 09:30"
  startTime: string; // "09:00"
  endTime: string; // "09:30"
  available: boolean;
};

export type DerivedDay = {
  date: string; // "YYYY-MM-DD"
  label: string; // "Today" | "Tomorrow" | "Mar 25"
  weekday: string; // "Mon"
  available: boolean;
  slots: DerivedSlot[];
};

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Minutes since midnight for an "HH:mm" string. Throws on malformed input. */
export function parseTimeToMinutes(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);

  if (!match) {
    throw new Error(`Invalid time value "${value}", expected "HH:mm".`);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) {
    throw new Error(`Invalid time value "${value}".`);
  }

  return hours * 60 + minutes;
}

function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Local calendar date as "YYYY-MM-DD" — not toISOString(), which would shift to UTC. */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dayLabel(date: Date, today: Date): string {
  const diffDays = Math.round(
    (startOfLocalDay(date).getTime() - startOfLocalDay(today).getTime()) / 86_400_000,
  );

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';

  return `${MONTH_LABELS[date.getMonth()]} ${date.getDate()}`;
}

function overlaps(
  slotStart: Date,
  slotEnd: Date,
  busy: BusyInterval,
): boolean {
  // Half-open intervals: a slot ending exactly when another starts does not clash.
  return slotStart < busy.endsAt && busy.startsAt < slotEnd;
}

/**
 * Build the next `days` calendar days of availability.
 *
 * A slot is unavailable when it starts in the past or overlaps a busy interval.
 * A day with no open slots is still returned (with `available: false`) so the UI
 * can render it as a disabled option rather than silently omitting it.
 */
export function deriveAvailability(input: {
  config: ClinicBookingConfig;
  busy: BusyInterval[];
  days: number;
  now?: Date;
}): DerivedDay[] {
  const { config, busy, days } = input;
  const now = input.now ?? new Date();

  const openMinutes = parseTimeToMinutes(config.openTime);
  const closeMinutes = parseTimeToMinutes(config.closeTime);
  const step = config.slotDurationMinutes;

  if (step <= 0) {
    throw new Error('slotDurationMinutes must be greater than zero.');
  }

  const openWeekdays = new Set(config.openWeekdays);
  const result: DerivedDay[] = [];

  for (let offset = 0; offset < days; offset += 1) {
    const date = addDays(startOfLocalDay(now), offset);
    const isOpenDay = openWeekdays.has(date.getDay());

    const slots: DerivedSlot[] = [];

    if (isOpenDay) {
      // A slot must fit entirely inside the window, so stop once start + step passes close.
      for (let start = openMinutes; start + step <= closeMinutes; start += step) {
        const end = start + step;

        const slotStart = new Date(date);
        slotStart.setHours(0, start, 0, 0);
        const slotEnd = new Date(date);
        slotEnd.setHours(0, end, 0, 0);

        const isPast = slotStart.getTime() <= now.getTime();
        const isTaken = busy.some((interval) => overlaps(slotStart, slotEnd, interval));

        slots.push({
          id: slotStart.toISOString(),
          label: `${formatMinutes(start)} - ${formatMinutes(end)}`,
          startTime: formatMinutes(start),
          endTime: formatMinutes(end),
          available: !isPast && !isTaken,
        });
      }
    }

    result.push({
      date: toLocalDateString(date),
      label: dayLabel(date, now),
      weekday: WEEKDAY_LABELS[date.getDay()],
      available: slots.some((slot) => slot.available),
      slots,
    });
  }

  return result;
}
