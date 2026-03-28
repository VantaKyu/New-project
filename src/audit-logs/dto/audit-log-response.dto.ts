import { AuditLog } from '@prisma/client';

export class AuditLogResponseDto {
  id: string;
  clinicId: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  oldValues: unknown;
  newValues: unknown;
  ipAddress: string | null;
  createdAt: Date;

  constructor(auditLog: AuditLog) {
    this.id = auditLog.id;
    this.clinicId = auditLog.clinicId;
    this.userId = auditLog.userId;
    this.action = auditLog.action;
    this.entityType = auditLog.entityType;
    this.entityId = auditLog.entityId;
    this.oldValues = auditLog.oldValues;
    this.newValues = auditLog.newValues;
    this.ipAddress = auditLog.ipAddress;
    this.createdAt = auditLog.createdAt;
  }
}
