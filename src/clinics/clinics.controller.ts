import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { ClinicsService } from './clinics.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('clinics')
@ApiBearerAuth('access-token')
@Controller('clinics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN)
export class ClinicsController {
  constructor(private readonly clinicsService: ClinicsService) {}

  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.clinicsService.getMe(user.clinicId);
  }

  @Patch('me')
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateClinicDto,
    @Req() request: Request,
  ) {
    return this.clinicsService.updateMe(user.clinicId, user.sub, dto, request.ip);
  }
}
