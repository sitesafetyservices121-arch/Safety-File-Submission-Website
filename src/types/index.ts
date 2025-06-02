export type UserRole = 'contractor' | 'auditor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  contractorId: string; // ID of the contractor User
  auditorId: string; // ID of the auditor User
}

export type DocumentStatus = 'pending' | 'uploaded' | 'approved' | 'rejected' | 'expired';

export interface RequiredDocument {
  id: string;
  name: string;
  description?: string;
}

export interface UploadedDocument {
  id: string;
  requiredDocumentId: string; // links to RequiredDocument
  fileName: string;
  fileUrl: string; // URL to the PDF
  status: DocumentStatus;
  uploadedAt: string; // ISO date string
  reviewedAt?: string; // ISO date string
  rejectionReason?: string;
  expiryDate?: string; // ISO date string
}

export interface SafetyFile {
  id:string;
  projectId: string;
  contractorId: string;
  auditorId: string;
  status: 'pending' | 'in-review' | 'approved' | 'requires-action';
  requiredDocuments: RequiredDocument[];
  uploadedDocuments: UploadedDocument[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface Employee {
  id: string;
  name: string;
  role: string; // e.g., "Site Manager", "Operator"
  medicalCertificateExpiry?: string; // ISO date string
  inductionExpiry?: string; // ISO date string
  otherComplianceData?: Record<string, any>; // For flexibility
  contractorId: string; // Belongs to which contractor
}

export interface ChatMessage {
  id: string;
  safetyFileId: string;
  senderId: string; // User ID
  senderName: string;
  timestamp: string; // ISO date string
  text: string;
}
