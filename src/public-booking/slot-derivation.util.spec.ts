import {
  ClinicBookingConfig,
  deriveAvailability,
  parseTimeToMinutes,
  toLocalDateString,
} from './slot-derivation.util';

// Wednesday 2026-03-25, 08:00 local.
const NOW = new Date(2026, 2, 25, 8, 0, 0);

const config: ClinicBookingConfig = {
  openWeekdays: [1, 2, 3, 4, 5], // Mon-Fri
  openTime: '09:00',
  closeTime: '11:00',
  slotDurationMinutes: 30,
};

function derive(overrides: Partial<Parameters<typeof deriveAvailability>[0]> = {}) {
  return deriveAvailability({ config, busy: [], days: 1, now: NOW, ...overrides });
}

describe('parseTimeToMinutes', () => {
  it('converts "HH:mm" to minutes since midnight', () => {
    expect(parseTimeToMinutes('00:00')).toBe(0);
    expect(parseTimeToMinutes('09:30')).toBe(570);
    expect(parseTimeToMinutes('23:59')).toBe(1439);
  });

  it('rejects malformed and out-of-range values', () => {
    expect(() => parseTimeToMinutes('9')).toThrow();
    expect(() => parseTimeToMinutes('09:5')).toThrow();
    expect(() => parseTimeToMinutes('24:00')).toThrow();
    expect(() => parseTimeToMinutes('09:60')).toThrow();
  });
});

describe('toLocalDateString', () => {
  it('uses the local calendar date rather than the UTC one', () => {
    // 23:30 local on the 25th is the 26th in UTC for timezones ahead of UTC.
    expect(toLocalDateString(new Date(2026, 2, 25, 23, 30))).toBe('2026-03-25');
    expect(toLocalDateString(new Date(2026, 2, 25, 0, 30))).toBe('2026-03-25');
  });
});

describe('deriveAvailability', () => {
  it('generates slots across the booking window at the configured step', () => {
    const [day] = derive();

    expect(day.slots.map((slot) => slot.label)).toEqual([
      '09:00 - 09:30',
      '09:30 - 10:00',
      '10:00 - 10:30',
      '10:30 - 11:00',
    ]);
  });

  it('never emits a slot that would run past closing time', () => {
    const [day] = derive({
      config: { ...config, closeTime: '10:20' },
    });

    expect(day.slots.map((slot) => slot.label)).toEqual(['09:00 - 09:30', '09:30 - 10:00']);
  });

  it('labels the first two days Today and Tomorrow, then a date', () => {
    const days = derive({ days: 3 });

    expect(days.map((day) => day.label)).toEqual(['Today', 'Tomorrow', 'Mar 27']);
    expect(days.map((day) => day.date)).toEqual(['2026-03-25', '2026-03-26', '2026-03-27']);
    expect(days.map((day) => day.weekday)).toEqual(['Wed', 'Thu', 'Fri']);
  });

  it('returns closed days with no slots and available=false', () => {
    // 2026-03-28 is a Saturday, which is not in openWeekdays.
    const days = derive({ days: 4 });
    const saturday = days[3];

    expect(saturday.date).toBe('2026-03-28');
    expect(saturday.slots).toEqual([]);
    expect(saturday.available).toBe(false);
  });

  it('marks slots that have already started as unavailable', () => {
    const days = derive({ days: 1, now: new Date(2026, 2, 25, 9, 45) });

    expect(days[0].slots.map((slot) => slot.available)).toEqual([false, false, true, true]);
  });

  it('marks slots overlapping an existing appointment as unavailable', () => {
    const [day] = derive({
      busy: [
        {
          startsAt: new Date(2026, 2, 25, 9, 30),
          endsAt: new Date(2026, 2, 25, 10, 0),
        },
      ],
    });

    expect(day.slots.map((slot) => slot.available)).toEqual([true, false, true, true]);
  });

  it('treats a busy interval that only touches a boundary as non-overlapping', () => {
    const [day] = derive({
      busy: [
        {
          startsAt: new Date(2026, 2, 25, 8, 30),
          endsAt: new Date(2026, 2, 25, 9, 0),
        },
      ],
    });

    expect(day.slots[0].available).toBe(true);
  });

  it('blocks every slot a longer appointment spans, but no more', () => {
    // 09:15-10:20 clips the first three slots and leaves 10:30-11:00 open.
    const [day] = derive({
      busy: [
        {
          startsAt: new Date(2026, 2, 25, 9, 15),
          endsAt: new Date(2026, 2, 25, 10, 20),
        },
      ],
    });

    expect(day.slots.map((slot) => slot.available)).toEqual([false, false, false, true]);
  });

  it('reports a day as unavailable when every slot is taken', () => {
    const [day] = derive({
      busy: [
        {
          startsAt: new Date(2026, 2, 25, 9, 0),
          endsAt: new Date(2026, 2, 25, 11, 0),
        },
      ],
    });

    expect(day.available).toBe(false);
    expect(day.slots).toHaveLength(4);
  });

  it('exposes the ISO start instant as the slot id', () => {
    const [day] = derive();

    expect(day.slots[0].id).toBe(new Date(2026, 2, 25, 9, 0).toISOString());
  });

  it('rejects a non-positive slot duration', () => {
    expect(() => derive({ config: { ...config, slotDurationMinutes: 0 } })).toThrow();
  });
});
