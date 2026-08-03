import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { CreatePatientFileDto } from './dto/create-patient-file.dto';
import { FilesService } from './files.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('files')
@ApiBearerAuth('access-token')
@Controller('files')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF, UserRole.DOCTOR)
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('metadata')
  createMetadata(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePatientFileDto,
    @Req() request: Request,
  ) {
    return this.filesService.createMetadata(user, dto, request.ip);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.filesService.findOne(user, id);
  }
}
