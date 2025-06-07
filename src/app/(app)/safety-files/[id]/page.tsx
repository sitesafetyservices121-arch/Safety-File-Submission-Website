
"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, FileText, MessageSquare, UploadCloud, ShieldCheck, XCircle, Download, Bot, Percent, FileClock, ClipboardEdit, CheckCircle, RotateCcw, TrendingUp } from 'lucide-react';
import type { SafetyFile, UserRole, UploadedDocument, RequiredDocument } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { DocumentUploadItem } from '@/components/safety-files/document-upload-item';
import { DocumentReviewItem } from '@/components/safety-files/document-review-item';
import { AiAuditSection } from '@/components/safety-files/ai-audit-section';
import { ChatInterface } from '@/components/chat/chat-interface';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

// Base required documents for a standard construction project
const baseRequiredDocuments: RequiredDocument[] = [
  { id: 'rd001', name: 'Site Safety Plan', description: 'Comprehensive plan covering all safety aspects on site.' },
  { id: 'rd002', name: 'Risk Assessment Matrix', description: 'Matrix identifying all potential risks and mitigation measures.' },
  { id: 'rd003', name: 'Employee Induction Records', description: 'Proof of OHS induction for all personnel on site.' },
  { id: 'rd004', name: 'Medical Certificates', description: 'Valid medical fitness certificates for relevant staff.', expiryTracked: true },
  { id: 'rd005', name: 'Equipment Inspection Log', description: 'Regular inspection log for all critical site equipment.' },
  { id: 'rd006', name: 'Letter of Good Standing (COIDA)', description: 'Proof of good standing with the compensation fund.', expiryTracked: true },
  { id: 'rd007', name: 'Method Statement (High-Risk Tasks)', description: 'Detailed procedure for executing high-risk activities safely.' },
];

// Mock data for sf001 (Alpha Site Construction)
const mockSafetyFileAlpha: SafetyFile = {
  id: 'sf001',
  projectId: 'P001',
  contractorId: 'C001',
  departmentId: 'DEPT_A',
  auditorId: 'A001',
  status: 'in-review', // Should match the list view
  projectName: 'Alpha Site Construction (Civils)', // Should match
  contractorName: 'BuildWell Ltd.',
  auditorName: 'Jane Smith (Auditor)',
  complianceScore: 75, // Should match
  requiredDocuments: [...baseRequiredDocuments],
  uploadedDocuments: [
    { id: 'ud001-alpha', requiredDocumentId: 'rd001', fileName: 'Alpha_Site_Safety_Plan_v1.2.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString() },
    { id: 'ud002-alpha', requiredDocumentId: 'rd002', fileName: 'Alpha_Risk_Assessment_Final.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString() },
    // rd003 (Employee Induction Records) is missing for Alpha - Contributes to <100% score
    { id: 'ud004-alpha', requiredDocumentId: 'rd004', fileName: 'Alpha_Med_Certs_Team.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25).toISOString() }, // Expires in 25 days
    // rd005 (Equipment Inspection Log) is missing for Alpha - Contributes to <100% score
    { id: 'ud006-alpha', requiredDocumentId: 'rd006', fileName: 'Alpha_COIDA_Cert_Expired.pdf', fileUrl: '#', status: 'rejected', rejectionReason: "Certificate has expired. Please upload a current one.", uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString() }, // Expired 15 days ago - Contributes to 'rejected' and low score
    { id: 'ud007-alpha', requiredDocumentId: 'rd007', fileName: 'Alpha_Method_Statement_CraneLift.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 300).toISOString() },
  ],
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), 
  updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(), 
};

interface TrackedDocumentWithStatus extends RequiredDocument {
  uploadedFileName?: string;
  expiryDisplayDate?: string;
  expiryBadgeVariant?: "destructive" | "secondary" | "default";
  expiryBadgeText?: string;
  isUploaded: boolean;
}

export default function SafetyFileDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [safetyFile, setSafetyFile] = useState<SafetyFile | null>(null); 
  const [trackedDocumentsWithStatus, setTrackedDocumentsWithStatus] = useState<TrackedDocumentWithStatus[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    let fileToLoad: SafetyFile; 
    
    switch (id) {
      case 'sf001': // Alpha Site Construction (Civils)
        fileToLoad = JSON.parse(JSON.stringify(mockSafetyFileAlpha)); 
        break;
      case 'sf002': // Beta Tower Maintenance
        let fileToLoad_sf002 = JSON.parse(JSON.stringify(mockSafetyFileAlpha)); // Start with Alpha as base
        fileToLoad_sf002.id = 'sf002';
        fileToLoad_sf002.projectId = 'P002';
        fileToLoad_sf002.contractorId = 'C002';
        fileToLoad_sf002.departmentId = undefined; 
        fileToLoad_sf002.projectName = 'Beta Tower Maintenance';
        fileToLoad_sf002.contractorName = 'SafeFix Solutions';
        fileToLoad_sf002.status = 'approved';
        fileToLoad_sf002.complianceScore = 95;
        fileToLoad_sf002.requiredDocuments = [...baseRequiredDocuments];
        fileToLoad_sf002.updatedAt = new Date().toISOString();
        fileToLoad_sf002.uploadedDocuments = [ // All documents approved for sf002
            { id: 'ud001-beta', requiredDocumentId: 'rd001', fileName: 'Beta_Site_Safety_Plan.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString() },
            { id: 'ud002-beta', requiredDocumentId: 'rd002', fileName: 'Beta_Risk_Assessment.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString() },
            { id: 'ud003-beta', requiredDocumentId: 'rd003', fileName: 'Beta_Induction_Records.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString() },
            { id: 'ud004-beta', requiredDocumentId: 'rd004', fileName: 'Beta_Med_Certs.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180).toISOString() },
            { id: 'ud005-beta', requiredDocumentId: 'rd005', fileName: 'Beta_Equip_Log.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString() },
            { id: 'ud006-beta', requiredDocumentId: 'rd006', fileName: 'Beta_COIDA_Cert.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString() },
            { id: 'ud007-beta', requiredDocumentId: 'rd007', fileName: 'Beta_Method_Statement.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString() },
        ];
        fileToLoad = fileToLoad_sf002;
        break;
      case 'sf003': // Gamma Pipeline Inspection (Civils)
         let fileToLoad_sf003: SafetyFile = {
            id: 'sf003',
            projectId: 'P003',
            contractorId: 'C001', // BuildWell Ltd.
            departmentId: 'DEPT_A', // Civils
            auditorId: 'A001',
            status: 'requires-action', // Matches user's table
            projectName: 'Gamma Pipeline Inspection (Civils)', // Matches
            contractorName: 'BuildWell Ltd.',
            auditorName: 'Jane Smith (Auditor)',
            complianceScore: 40, // Matches
            requiredDocuments: [...baseRequiredDocuments],
            uploadedDocuments: [
                { id: 'ud001-gamma', requiredDocumentId: 'rd001', fileName: 'Gamma_Site_Safety_Plan_v0.8.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000*60*60*24*2).toISOString() },
                { id: 'ud002-gamma', requiredDocumentId: 'rd002', fileName: 'Gamma_Risk_Assessment_Incomplete.pdf', fileUrl: '#', status: 'rejected', rejectionReason: "Missing critical risk severities. Section 4 needs rework.", uploadedAt: new Date(Date.now() - 1000*60*60*24*3).toISOString(), reviewedAt: new Date().toISOString() },
                // rd003 Employee Induction Records is MISSING for Gamma
                { id: 'ud004-gamma', requiredDocumentId: 'rd004', fileName: 'Gamma_MedCerts.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000*60*60*24*1).toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 50).toISOString() }, // Valid
                // rd005 Equipment Inspection Log is MISSING for Gamma
                { id: 'ud006-gamma', requiredDocumentId: 'rd006', fileName: 'Gamma_COIDA_Expired.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000*60*60*24*4).toISOString(), expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString() }, // Expired
                { id: 'ud007-gamma', requiredDocumentId: 'rd007', fileName: 'Gamma_Method_Statement_Approved.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000*60*60*24*5).toISOString(), reviewedAt: new Date().toISOString() },
            ],
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
            updatedAt: new Date().toISOString(),
         };
         fileToLoad = fileToLoad_sf003;
        break;
      case 'sf004': // Delta Site Prep
        let fileToLoad_sf004 = JSON.parse(JSON.stringify(mockSafetyFileAlpha));
        fileToLoad_sf004.id = 'sf004';
        fileToLoad_sf004.projectId = 'P004';
        fileToLoad_sf004.contractorId = 'C003';
        fileToLoad_sf004.departmentId = undefined;
        fileToLoad_sf004.projectName = 'Delta Site Prep'; 
        fileToLoad_sf004.contractorName = 'QuickStart Construction';
        fileToLoad_sf004.status = 'pending'; 
        fileToLoad_sf004.complianceScore = 10; 
        fileToLoad_sf004.requiredDocuments = [...baseRequiredDocuments];
        fileToLoad_sf004.uploadedDocuments = []; // No documents uploaded
        fileToLoad_sf004.updatedAt = new Date().toISOString();
        fileToLoad = fileToLoad_sf004;
        break;
      case 'sf005': // Omega Reactor Piping (Mechanical)
        let fileToLoad_sf005: SafetyFile = {
            id: 'sf005',
            projectId: 'P005',
            contractorId: 'C001',
            departmentId: 'DEPT_B', // Mechanical Department
            auditorId: 'A001',
            status: 'in-review',
            projectName: 'Omega Reactor Piping (Mechanical)',
            contractorName: 'BuildWell Ltd.',
            auditorName: 'Jane Smith (Auditor)',
            complianceScore: 70,
            requiredDocuments: [...baseRequiredDocuments],
            uploadedDocuments: [], // Will be populated specifically
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
            updatedAt: new Date().toISOString(),
        };
        
        const omega_uploads: UploadedDocument[] = [];
        // Site Safety Plan - uploaded
        if (baseRequiredDocuments.find(d => d.id === 'rd001')) {
            omega_uploads.push({ id: 'ud-rd001-omega', requiredDocumentId: 'rd001', fileName: 'Omega_Site_Safety_Plan.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString() });
        }
        // Risk Assessment - approved
        if (baseRequiredDocuments.find(d => d.id === 'rd002')) {
            omega_uploads.push({ id: 'ud-rd002-omega', requiredDocumentId: 'rd002', fileName: 'Omega_Risk_Assessment.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString() });
        }
        // Employee Induction - uploaded
        if (baseRequiredDocuments.find(d => d.id === 'rd003')) {
            omega_uploads.push({ id: 'ud003-omega', requiredDocumentId: 'rd003', fileName: 'Omega_Inductions.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString()});
        }
        // Medical Certs - approved, valid
        if (baseRequiredDocuments.find(d => d.id === 'rd004')) {
            omega_uploads.push({ id: 'ud004-omega', requiredDocumentId: 'rd004', fileName: 'Omega_MedCerts.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*90).toISOString() });
        }
        // Method Statement - uploaded
        if (baseRequiredDocuments.find(d => d.id === 'rd007')) {
            omega_uploads.push({ id: 'ud-rd007-omega', requiredDocumentId: 'rd007', fileName: 'Omega_Piping_Method_Statement.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString() });
        }
        fileToLoad_sf005.uploadedDocuments = omega_uploads;
        fileToLoad = fileToLoad_sf005;
        break;
      default: 
        let defaultFile = JSON.parse(JSON.stringify(mockSafetyFileAlpha));
            defaultFile.id = id;
            defaultFile.projectName = `Project ${id} (${mockSafetyFileAlpha.projectName})`;
            defaultFile.requiredDocuments = [...baseRequiredDocuments]; // Ensure default also uses base
            // You might want to clear or set default uploadedDocuments for unknown IDs
            defaultFile.uploadedDocuments = []; 
        fileToLoad = defaultFile;
    }
    setSafetyFile(fileToLoad);

  }, [id]);

  useEffect(() => {
    if (safetyFile) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);
      thirtyDaysFromNow.setHours(0, 0, 0, 0);

      const processedDocs = safetyFile.requiredDocuments
        .filter(d => d.expiryTracked)
        .map(doc => {
          const uploaded = safetyFile.uploadedDocuments.find(ud => ud.requiredDocumentId === doc.id);
          let status: TrackedDocumentWithStatus = { ...doc, isUploaded: !!uploaded, uploadedFileName: uploaded?.fileName };

          if (uploaded && uploaded.expiryDate) {
            const expiryDate = new Date(uploaded.expiryDate);
            expiryDate.setHours(0,0,0,0);
            status.expiryDisplayDate = expiryDate.toLocaleDateString();

            if (expiryDate < today) {
              status.expiryBadgeVariant = "destructive";
              status.expiryBadgeText = "Expired: ";
            } else if (expiryDate < thirtyDaysFromNow) {
              status.expiryBadgeVariant = "secondary";
              status.expiryBadgeText = "Expires Soon: ";
            } else {
              status.expiryBadgeVariant = "default";
              status.expiryBadgeText = "Expires: ";
            }
          }
          return status;
        });
      setTrackedDocumentsWithStatus(processedDocs);
    }
  }, [safetyFile]);


  if (!userRole || !safetyFile) {
    return <div className="flex h-full items-center justify-center"><p>Loading safety file details...</p></div>;
  }

  const getDocumentStatus = (reqDocId: string): UploadedDocument | undefined => {
    return safetyFile.uploadedDocuments.find(ud => ud.requiredDocumentId === reqDocId);
  };
  
  const uploadedRequiredDocsCount = safetyFile.requiredDocuments.filter(
    reqDoc => safetyFile.uploadedDocuments.some(upDoc => upDoc.requiredDocumentId === reqDoc.id)
  ).length;
  const contractorUploadProgress = safetyFile.requiredDocuments.length > 0
    ? Math.round((uploadedRequiredDocsCount / safetyFile.requiredDocuments.length) * 100)
    : 0;

  const reviewedUploadedDocsCount = safetyFile.uploadedDocuments.filter(
    doc => doc.status === 'approved' || doc.status === 'rejected'
  ).length;
  const auditorReviewProgress = safetyFile.uploadedDocuments.length > 0
    ? Math.round((reviewedUploadedDocsCount / safetyFile.uploadedDocuments.length) * 100)
    : 0;
  
  const approvedDocsCount = safetyFile.requiredDocuments.filter(
    reqDoc => safetyFile.uploadedDocuments.some(upDoc => upDoc.requiredDocumentId === reqDoc.id && upDoc.status === 'approved')
  ).length;
  const overallApprovalProgress = safetyFile.requiredDocuments.length > 0
    ? Math.round((approvedDocsCount / safetyFile.requiredDocuments.length) * 100)
    : 0;


  const handleDocumentUpload = (requiredDocId: string, file: File) => {
    const newUploadedDoc: UploadedDocument = {
      id: `ud${Date.now()}`,
      requiredDocumentId: requiredDocId,
      fileName: file.name,
      fileUrl: URL.createObjectURL(file), 
      status: 'uploaded',
      uploadedAt: new Date().toISOString(),
    };
    setSafetyFile(prev => prev ? ({
      ...prev,
      uploadedDocuments: [...prev.uploadedDocuments.filter(ud => ud.requiredDocumentId !== requiredDocId), newUploadedDoc],
      updatedAt: new Date().toISOString(),
      status: prev.status === 'pending' ? 'in-review' : prev.status, 
    }) : null);
  };

  const handleDocumentReview = (docId: string, newStatus: 'approved' | 'rejected', reason?: string) => {
     setSafetyFile(prev => prev ? ({
      ...prev,
      uploadedDocuments: prev.uploadedDocuments.map(doc => 
        doc.id === docId ? { ...doc, status: newStatus, rejectionReason: reason, reviewedAt: new Date().toISOString() } : doc
      ),
      updatedAt: new Date().toISOString(),
    }) : null);
  };
  
  const handleSetFileStatus = (newStatus: SafetyFile['status']) => {
    setSafetyFile(prev => prev ? ({
      ...prev,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    }) : null);
    toast({
      title: "Safety File Status Updated",
      description: `File status changed to "${newStatus.replace('-', ' ')}".`,
    });
  };

  const getFileStatusBadgeVariant = (status: SafetyFile['status']) => {
    switch (status) {
      case 'approved': return 'default';
      case 'requires-action': return 'destructive';
      case 'pending': return 'outline';
      default: return 'secondary'; 
    }
  };

  const getComplianceScoreVariant = (score?: number): "default" | "secondary" | "destructive" | "outline" => {
    if (typeof score === 'undefined') return 'outline';
    if (score >= 90) return 'default';
    if (score >= 70) return 'secondary';
    return 'destructive';
  };

  const FileStatusIcon = ({ status }: { status: SafetyFile['status'] }) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="mr-1.5 h-4 w-4 text-primary-foreground" />;
      case 'in-review': return <ClipboardEdit className="mr-1.5 h-4 w-4 text-secondary-foreground" />;
      case 'requires-action': return <AlertTriangle className="mr-1.5 h-4 w-4 text-destructive-foreground" />;
      case 'pending': return <FileClock className="mr-1.5 h-4 w-4 text-foreground" />;
      default: return null;
    }
  };

  const allRequiredDocsUploaded = safetyFile.requiredDocuments.every(
    reqDoc => safetyFile.uploadedDocuments.some(upDoc => upDoc.requiredDocumentId === reqDoc.id)
  );
  const allUploadedDocsApproved = safetyFile.uploadedDocuments.length > 0 && 
                                  safetyFile.uploadedDocuments.every(doc => doc.status === 'approved');
  const canApproveFile = userRole === 'auditor' && 
                         safetyFile.status !== 'approved' &&
                         allRequiredDocsUploaded &&
                         allUploadedDocsApproved;

  const anyDocRejected = safetyFile.uploadedDocuments.some(doc => doc.status === 'rejected');
  const anyDocMissing = safetyFile.requiredDocuments.some(
    reqDoc => !safetyFile.uploadedDocuments.some(upDoc => upDoc.requiredDocumentId === reqDoc.id)
  );
  const canMarkRequiresAction = userRole === 'auditor' &&
                                safetyFile.status !== 'requires-action' &&
                                (anyDocRejected || anyDocMissing || (safetyFile.status === 'in-review' && safetyFile.uploadedDocuments.length > 0 && !allUploadedDocsApproved));
                                
  const canRevertToInReview = userRole === 'auditor' && 
                              (safetyFile.status === 'approved' || safetyFile.status === 'requires-action');


  return (
    <div className="animate-in fade-in-50 duration-500 space-y-8">
      <PageHeader 
        title={safetyFile.projectName}
        description={`Safety File ID: ${safetyFile.id} | Contractor: ${safetyFile.contractorName} ${safetyFile.departmentId ? `(${safetyFile.departmentId})` : ''}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>File Overview</CardTitle>
              <div className="flex justify-between items-center mt-1">
                <Badge variant={getFileStatusBadgeVariant(safetyFile.status)} className="capitalize text-sm px-3 py-1 flex items-center">
                  <FileStatusIcon status={safetyFile.status} />
                  <span>{safetyFile.status.replace('-', ' ')}</span>
                </Badge>
                {typeof safetyFile.complianceScore !== 'undefined' && (
                  <Badge variant={getComplianceScoreVariant(safetyFile.complianceScore)} className="text-sm px-3 py-1 flex items-center">
                    <TrendingUp className="mr-1.5 h-4 w-4" />
                    Compliance: {safetyFile.complianceScore}%
                  </Badge>
                )}
              </div>
               <p className="text-sm text-muted-foreground pt-2">Last Updated: {new Date(safetyFile.updatedAt).toLocaleDateString()}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <p><strong className="font-medium">Auditor:</strong> {safetyFile.auditorName || 'Not Assigned'}</p>
              <p><strong className="font-medium">Created:</strong> {new Date(safetyFile.createdAt).toLocaleDateString()}</p>
              
              <div className="mt-2">
                <h4 className="font-medium mb-1 text-sm flex items-center">
                  <UploadCloud className="mr-2 h-4 w-4 text-primary" />
                  Contractor Upload Status: {contractorUploadProgress}%
                </h4>
                <Progress value={contractorUploadProgress} className="h-2" aria-label={`Contractor upload progress ${contractorUploadProgress}%`} />
                <p className="text-xs text-muted-foreground mt-0.5">
                  {uploadedRequiredDocsCount} of {safetyFile.requiredDocuments.length} required documents uploaded.
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-1 text-sm flex items-center">
                  <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
                  Auditor Review Status: {auditorReviewProgress}%
                </h4>
                <Progress value={auditorReviewProgress} className="h-2" aria-label={`Auditor review progress ${auditorReviewProgress}%`} />
                 <p className="text-xs text-muted-foreground mt-0.5">
                  {reviewedUploadedDocsCount} of {safetyFile.uploadedDocuments.length} uploaded documents reviewed.
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-1 text-sm flex items-center">
                  <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                  Final Approval Status: {overallApprovalProgress}%
                </h4>
                <Progress value={overallApprovalProgress} className="h-2 bg-green-500/30 [&>div]:bg-green-500" aria-label={`Final approval progress ${overallApprovalProgress}%`} />
                <p className="text-xs text-muted-foreground mt-0.5">
                  {approvedDocsCount} of {safetyFile.requiredDocuments.length} required documents fully approved.
                </p>
              </div>
            </CardContent>
            {userRole === 'auditor' && (
                <CardFooter className="flex justify-end gap-2 border-t pt-4">
                    {canRevertToInReview && (
                         <Button variant="outline" size="sm" onClick={() => handleSetFileStatus('in-review')}>
                            <RotateCcw className="mr-2 h-4 w-4" /> Revert to In Review
                        </Button>
                    )}
                    {canMarkRequiresAction && (
                        <Button variant="destructive" size="sm" onClick={() => handleSetFileStatus('requires-action')}>
                            <XCircle className="mr-2 h-4 w-4" /> Mark Requires Action
                        </Button>
                    )}
                    {canApproveFile && (
                        <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleSetFileStatus('approved')}>
                            <CheckCircle className="mr-2 h-4 w-4" /> Approve Entire File
                        </Button>
                    )}
                     {!canApproveFile && !canMarkRequiresAction && !canRevertToInReview && safetyFile.status !== 'pending' && (
                        <p className="text-sm text-muted-foreground">No overall file actions available based on current document statuses.</p>
                    )}
                     {safetyFile.status === 'pending' && (
                        <p className="text-sm text-muted-foreground">File is pending initial contractor uploads.</p>
                    )}
                </CardFooter>
            )}
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Required Documents</CardTitle>
              <CardDescription>
                {userRole === 'contractor' ? 'Upload the following documents to complete your safety file.' : 'Review uploaded documents for this safety file.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {safetyFile.requiredDocuments.map((reqDoc) => {
                const uploadedDoc = getDocumentStatus(reqDoc.id);
                if (userRole === 'contractor') {
                  return <DocumentUploadItem key={reqDoc.id} requiredDoc={reqDoc} uploadedDoc={uploadedDoc} onFileUpload={handleDocumentUpload} />;
                }
                return <DocumentReviewItem key={reqDoc.id} requiredDoc={reqDoc} uploadedDoc={uploadedDoc} onReview={handleDocumentReview} />;
              })}
              {safetyFile.requiredDocuments.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No documents are required for this safety file.</p>
              )}
            </CardContent>
          </Card>
          
          {userRole === 'auditor' && (
             <AiAuditSection safetyFileId={safetyFile.id} onAuditComplete={(newScore) => {
                 if (typeof newScore === 'number') {
                    setSafetyFile(prev => prev ? ({...prev, complianceScore: newScore, updatedAt: new Date().toISOString() }) : null);
                 }
             }} />
          )}
        </div>

        <div className="lg:col-span-1 space-y-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="mr-2 h-5 w-5 text-primary" />
                Live Chat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChatInterface safetyFileId={safetyFile.id} currentUserRole={userRole!} />
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center">
                    <AlertTriangle className="mr-2 h-5 w-5 text-primary" />
                    Expiry Tracking
                </CardTitle>
                <CardDescription>Monitor document expiry dates.</CardDescription>
            </CardHeader>
            <CardContent>
                {trackedDocumentsWithStatus.length > 0 ? (
                    <ul className="space-y-2">
                        {trackedDocumentsWithStatus.map(doc => (
                            <li key={doc.id} className="text-sm p-2 rounded-md bg-card-foreground/5">
                                <div className="flex justify-between items-center">
                                  <span className="flex-1 pr-2">{doc.name}</span>
                                  {doc.isUploaded && doc.expiryBadgeVariant && doc.expiryDisplayDate ? (
                                    <Badge 
                                      variant={doc.expiryBadgeVariant} 
                                      className={doc.expiryBadgeVariant === "secondary" ? "bg-yellow-500 text-black hover:bg-yellow-500/90" : doc.expiryBadgeVariant === "default" ? "bg-green-600 text-white hover:bg-green-700/90" : ""}
                                    >
                                        {doc.expiryBadgeText} 
                                        {doc.expiryDisplayDate}
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline">{doc.isUploaded ? 'Expiry Not Set' : 'Not Uploaded'}</Badge>
                                  )}
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">No documents with tracked expiry dates for this file.</p>
                )}
                 {safetyFile.requiredDocuments.filter(d => d.expiryTracked).length === 0 && (
                    <p className="text-sm text-muted-foreground">No documents are being tracked for expiry for this file type.</p>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
    

    