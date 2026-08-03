import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { AppointmentQueryDto } from './dto/appointment-query.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { AppointmentsService } from './appointments.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('appointments')
@ApiBearerAuth('access-token')
@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF, UserRole.DOCTOR)
  @ApiOperation({
    summary: 'List appointments for the caller\'s clinic',
    description:
      'Paginated and filterable. DOCTOR callers are silently narrowed to their own appointments regardless of the doctorId filter.',
  })
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: AppointmentQueryDto) {
    return this.appointmentsService.findAll(user, query);
  }

  @Post()
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAppointmentDto,
    @Req() request: Request,
  ) {
    return this.appointmentsService.create(user, dto, request.ip);
  }

  @Get(':id')
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF, UserRole.DOCTOR)
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.appointmentsService.findOne(user, id);
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF, UserRole.DOCTOR)
  @ApiOperation({
    summary: 'Update an appointment',
    description:
      'DOCTOR callers may only edit `notes` on their own appointments; sending any scheduling field is rejected with 403.',
  })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
    @Req() request: Request,
  ) {
    return this.appointmentsService.update(user, id, dto, request.ip);
  }

  @Patch(':id/status')
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF, UserRole.DOCTOR)
  @ApiOperation({
    summary: 'Transition an appointment to a new status',
    description:
      'Validated against the state machine in appointment-status.util.ts: SCHEDULED -> CONFIRMED | CANCELLED | NO_SHOW; CONFIRMED -> COMPLETED | CANCELLED | NO_SHOW. COMPLETED, CANCELLED and NO_SHOW are terminal. Re-sending the current status is a no-op; any other transition returns 400.',
  })
  updateStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentStatusDto,
    @Req() request: Request,
  ) {
    return this.appointmentsService.updateStatus(user, id, dto, request.ip);
  }
}
