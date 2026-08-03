import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AvailabilityQueryDto } from './dto/availability-query.dto';
import { CreatePublicBookingDto } from './dto/create-public-booking.dto';
import { PublicBookingService } from './public-booking.service';

/**
 * Unauthenticated surface backing the patient-facing booking site.
 *
 * Deliberately carries no authentication guard — guards in this codebase are applied
 * per-controller, so omitting JwtAuthGuard is what makes these routes public.
 * The write endpoint still gets a rate-limit guard.
 */
@ApiTags('public-booking')
@Controller('public')
export class PublicBookingController {
  constructor(private readonly publicBookingService: PublicBookingService) {}

  @Get('clinics')
  @ApiOperation({
    summary: 'List clinics that have a public booking page',
    description: 'Unauthenticated. Backs the clinic index on the booking site.',
  })
  listClinics() {
    return this.publicBookingService.listClinics();
  }

  @Get('clinics/:slug')
  @ApiOperation({
    summary: 'Public profile for a single clinic',
    description:
      'Unauthenticated. Returns 404 for an unknown slug; `bookingStatus` is "disabled" when the clinic is inactive or has switched online booking off.',
  })
  getClinic(@Param('slug') slug: string) {
    return this.publicBookingService.getClinic(slug);
  }

  @Get('clinics/:slug/availability')
  @ApiOperation({
    summary: 'Derived appointment availability',
    description:
      'Unauthenticated. Slots are computed from the clinic booking window minus appointments already booked for the assigned doctor. Each slot `id` is the ISO start instant and is what the booking endpoint expects. Returns an empty array when the clinic is not bookable.',
  })
  getAvailability(@Param('slug') slug: string, @Query() query: AvailabilityQueryDto) {
    return this.publicBookingService.getAvailability(slug, query.days);
  }

  @Post('clinics/:slug/appointments')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Book an appointment as a patient',
    description:
      'Unauthenticated and rate limited to 5 requests per minute per IP. Creates the patient record on first booking, then the appointment. Returns 409 if the slot was taken between reading availability and posting.',
  })
  createBooking(
    @Param('slug') slug: string,
    @Body() dto: CreatePublicBookingDto,
    @Req() request: Request,
  ) {
    return this.publicBookingService.createBooking(slug, dto, request.ip);
  }
}
