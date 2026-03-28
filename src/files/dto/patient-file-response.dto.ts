import { PatientFile } from '@prisma/client';

export class PatientFileResponseDto {
  id: string;
  clinicId: string;
  patientId: string;
  uploadedBy: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  createdAt: Date;

  constructor(file: PatientFile) {
    this.id = file.id;
    this.clinicId = file.clinicId;
    this.patientId = file.patientId;
    this.uploadedBy = file.uploadedBy;
    this.fileName = file.fileName;
    this.fileUrl = file.fileUrl;
    this.fileType = file.fileType;
    this.createdAt = file.createdAt;
  }
}
