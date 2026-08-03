import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtRefreshGuard } from '../common/guards/jwt-refresh.guard';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterClinicDto } from './dto/register-clinic.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register-clinic')
  @ApiOperation({
    summary: 'Create a new clinic tenant and its first OWNER user',
    description: 'Unauthenticated. Returns the same token pair as login.',
  })
  registerClinic(@Body() dto: RegisterClinicDto, @Req() request: Request) {
    return this.authService.registerClinic(dto, request.ip);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Exchange credentials for an access/refresh token pair',
    description:
      'Unauthenticated. Copy the returned `accessToken` into the Authorize dialog to call protected endpoints.',
  })
  login(@Body() dto: LoginDto, @Req() request: Request) {
    return this.authService.login(dto, request.ip);
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @ApiOperation({
    summary: 'Rotate the token pair using a refresh token',
    description:
      'Send the refresh token in the request body. Rotation is single-session: the previous refresh token is invalidated.',
  })
  refresh(
    @CurrentUser() user: AuthenticatedUser,
    @Body() _dto: RefreshTokenDto,
  ) {
    return this.authService.refresh(user);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Clear the stored refresh token for the current user' })
  logout(@CurrentUser() user: AuthenticatedUser, @Req() request: Request) {
    return this.authService.logout(user, request.ip);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Return the authenticated user and their clinic' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user);
  }
}
