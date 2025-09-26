
import { z } from 'zod'; // Ensure Zod is imported

export type UserRole = 'contractor' | 'auditor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  departmentId?: string;
  departmentName?: string;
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
  expiryTracked?: boolean; // Added to track if expiry is relevant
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
  projectName: string;
  contractorName: string;
  auditorName?: string;
  complianceScore?: number; 
  departmentId?: string; // For contractor company departments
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

// Incident Reporting Types
export type IncidentType = 'Accident' | 'Incident' | 'Near Miss';
export const incidentTypes: IncidentType[] = ['Accident', 'Incident', 'Near Miss'];

export type IncidentSeverity = 'Minor' | 'Moderate' | 'Major' | 'Critical';
export const incidentSeverities: IncidentSeverity[] = ['Minor', 'Moderate', 'Major', 'Critical'];

export type IncidentStatus = 'Reported' | 'Under Investigation' | 'Action Required' | 'Resolved' | 'Closed';
export const incidentStatuses: IncidentStatus[] = ['Reported', 'Under Investigation', 'Action Required', 'Resolved', 'Closed'];


export interface IncidentReport {
  id: string;
  type: IncidentType;
  occurrenceDate: string; // ISO date string (date part only)
  occurrenceTime: string; // HH:mm format
  location: string;
  description: string;
  severity: IncidentSeverity;
  reportedByContractorId: string;
  reportedByContractorName: string; // For display convenience
  reportedAt: string; // ISO date string, when the report was submitted
  status: IncidentStatus;
  auditorRemarks?: string;
  projectId?: string; // Optional: link to a specific project
  projectName?: string; // Optional: for display
}

// AI types are defined and exported from their respective flow files
// to avoid "use server" constraint violations.
// e.g., import type { AutoAuditSafetyFileOutput } from '@/ai/flows/auto-audit-safety-file';
// e.g., import type { SummarizeDocumentContentOutput } from '@/ai/flows/summarize-document-content-flow';


// AI Incident Text Analysis Types
export interface AnalyzeIncidentTextFlowInput {
  incidentText: string;
}
export interface AnalyzeIncidentTextFlowOutput {
  suggestedType: IncidentType;
  suggestedSeverity: IncidentSeverity;
  justification: string;
}

// Employee Training Records
export type TrainingStatus = 'Pending' | 'Completed' | 'Expired' | 'Expiring Soon' | 'Upcoming';
export const trainingStatuses: TrainingStatus[] = ['Pending', 'Completed', 'Expired', 'Expiring Soon', 'Upcoming'];

export interface TrainingRecord {
  id?: string;
  employeeId: string;
  employeeName: string; // For display convenience
  courseName: string;
  completionDate?: string; // ISO date string
  expiryDate?: string; // ISO date string
  status: TrainingStatus;
  certificateUrl?: string; // Mock, link to a placeholder or not implemented for upload
  awardedBy?: string; // e.g., "Institution Name"
  contractorId: string; // To scope records for contractor view, matches Employee.contractorId
}
