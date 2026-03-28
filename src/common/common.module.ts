import { Module } from '@nestjs/common';
import { ClinicAccessService } from './services/clinic-access.service';

@Module({
  providers: [ClinicAccessService],
  exports: [ClinicAccessService],
})
export class CommonModule {}
