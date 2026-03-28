import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { CommonModule } from '../common/common.module';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

@Module({
  imports: [AuditLogsModule, CommonModule],
  controllers: [FilesController],
  providers: [FilesService],
})
export class FilesModule {}
