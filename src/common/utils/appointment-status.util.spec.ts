import { BadRequestException } from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import { assertValidAppointmentTransition } from './appointment-status.util';

describe('assertValidAppointmentTransition', () => {
  it('allows scheduled to confirmed', () => {
    expect(() =>
      assertValidAppointmentTransition(AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED),
    ).not.toThrow();
  });

  it('allows no-op transitions', () => {
    expect(() =>
      assertValidAppointmentTransition(AppointmentStatus.COMPLETED, AppointmentStatus.COMPLETED),
    ).not.toThrow();
  });

  it('rejects invalid terminal transitions', () => {
    expect(() =>
      assertValidAppointmentTransition(AppointmentStatus.CANCELLED, AppointmentStatus.CONFIRMED),
    ).toThrow(BadRequestException);
  });
});
