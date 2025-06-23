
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
import { AiAuditingBenefitsExplained } from '@/components/safety-files/ai-auditing-benefits-explained';
import { ChatInterface } from '@/components/chat/chat-interface';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

// New document sections structure for showcase
const documentSections: { [key: string]: RequiredDocument[] } = {
  'General & Legal': [
    { id: 'rd_gl_01', name: 'Letter of Good Standing', description: 'Proof of good standing with the compensation fund.', expiryTracked: true },
    { id: 'rd_gl_02', name: '2026-1-1', description: 'Placeholder for specific legal document.' },
    { id: 'rd_gl_03', name: 'Section 37.2 Agreement', description: 'Mandatory agreement between client and contractor.' },
    { id: 'rd_gl_04', name: 'Appointments', description: 'Legal appointments for key personnel.' },
    { id: 'rd_gl_05', name: 'Notification of construction work', description: 'Official notification submitted to the Department of Labour.' },
    { id: 'rd_gl_06', name: 'Contractor`s Health and Safety Plan', description: 'The main safety plan for the project.' },
  ],
  'Medical and Training': [
    { id: 'rd_mt_01', name: 'ID / Passport Copy', description: 'Identification for all personnel on site.' },
    { id: 'rd_mt_02', name: 'Medical fitness certificates', description: 'Valid medicals for all relevant employees.', expiryTracked: true },
    { id: 'rd_mt_03', name: 'AMSA SHERQ Induction', description: 'Proof of site-specific induction training.' },
    { id: 'rd_mt_04', name: 'Competency Letter', description: 'Proof of competency for specific roles.' },
    { id: 'rd_mt_05', name: 'FPS Training', description: 'Training for Fall Protection Systems.' },
  ],
  'Task HIRA and register': [
    { id: 'rd_th_01', name: 'Area and Task HIRA', description: 'Hazard Identification and Risk Assessment for the work area and tasks.' },
    { id: 'rd_th_02', name: 'Daily task specific HIRA', description: 'Daily risk assessments for tasks to be performed.' },
    { id: 'rd_th_03', name: 'Tools and equipment inspection registers', description: 'Daily/weekly inspection checklists.' },
    { id: 'rd_th_04', name: 'Toolbox talks', description: 'Records of daily safety briefings.' },
  ],
};

// Flattened list for use in SafetyFile object and calculations
const allRequiredDocuments = Object.values(documentSections).flat();

// Mock data for sf001 (Alpha Site Construction) using the new structure
const mockSafetyFileAlpha: SafetyFile = {
  id: 'sf001',
  projectId: 'P001',
  contractorId: 'C001',
  departmentId: 'DEPT_A',
  auditorId: 'A001',
  status: 'in-review', 
  projectName: 'Alpha Site Construction (Civils)', 
  contractorName: 'BuildWell Ltd.',
  auditorName: 'Jane Smith (Auditor)',
  complianceScore: 75, 
  requiredDocuments: allRequiredDocuments,
  uploadedDocuments: [
    { id: 'ud-alpha-gl01', requiredDocumentId: 'rd_gl_01', fileName: 'Alpha_LOGS_Expired.pdf', fileUrl: '#', status: 'rejected', rejectionReason: "Certificate has expired. Please upload a current one.", uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString() },
    { id: 'ud-alpha-gl03', requiredDocumentId: 'rd_gl_03', fileName: 'Alpha_37_2_Agreement.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString() },
    { id: 'ud-alpha-gl06', requiredDocumentId: 'rd_gl_06', fileName: 'Alpha_Safety_Plan_v1.2.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString() },
    { id: 'ud-alpha-mt02', requiredDocumentId: 'rd_mt_02', fileName: 'Alpha_Med_Certs_Team.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25).toISOString() },
    { id: 'ud-alpha-mt03', requiredDocumentId: 'rd_mt_03', fileName: 'Alpha_Induction_Records.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString() },
    { id: 'ud-alpha-th02', requiredDocumentId: 'rd_th_02', fileName: 'Alpha_Daily_HIRA_2024-07-25.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString() }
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
      case 'sf001': 
        fileToLoad = JSON.parse(JSON.stringify(mockSafetyFileAlpha)); 
        break;
      case 'sf002': 
        let fileToLoad_sf002 = JSON.parse(JSON.stringify(mockSafetyFileAlpha)); 
        fileToLoad_sf002.id = 'sf002';
        fileToLoad_sf002.projectId = 'P002';
        fileToLoad_sf002.contractorId = 'C002';
        fileToLoad_sf002.departmentId = undefined; 
        fileToLoad_sf002.projectName = 'Beta Tower Maintenance';
        fileToLoad_sf002.contractorName = 'SafeFix Solutions';
        fileToLoad_sf002.status = 'approved';
        fileToLoad_sf002.complianceScore = 95;
        fileToLoad_sf002.requiredDocuments = [...allRequiredDocuments];
        fileToLoad_sf002.updatedAt = new Date().toISOString();
        // Create a fully approved set of documents for this file
        fileToLoad_sf002.uploadedDocuments = allRequiredDocuments.map((doc, i) => ({
             id: `ud-beta-${doc.id}`, 
             requiredDocumentId: doc.id, 
             fileName: `${doc.name.replace(/\s+/g, '_')}_Beta.pdf`, 
             fileUrl: '#', 
             status: 'approved', 
             uploadedAt: new Date(Date.now() - 1000*60*60*24*(i+1)).toISOString(),
             reviewedAt: new Date().toISOString(),
             ...(doc.expiryTracked && { expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString() })
        }));
        fileToLoad = fileToLoad_sf002;
        break;
      case 'sf003': 
         let fileToLoad_sf003: SafetyFile = {
            ...JSON.parse(JSON.stringify(mockSafetyFileAlpha)),
            id: 'sf003',
            projectId: 'P003',
            contractorId: 'C001', 
            departmentId: 'DEPT_A', 
            status: 'requires-action', 
            projectName: 'Gamma Pipeline Inspection (Civils)', 
            complianceScore: 40, 
            uploadedDocuments: [
                 { id: 'ud-gamma-gl01', requiredDocumentId: 'rd_gl_01', fileName: 'Gamma_LOGS.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*50).toISOString() },
                 { id: 'ud-gamma-gl03', requiredDocumentId: 'rd_gl_03', fileName: 'Gamma_Agreement_v0.5.pdf', fileUrl: '#', status: 'rejected', rejectionReason: 'Agreement is not signed.', uploadedAt: new Date().toISOString() },
                 // Others are missing
            ],
            updatedAt: new Date().toISOString(),
         };
         fileToLoad = fileToLoad_sf003;
        break;
      case 'sf004': 
        let fileToLoad_sf004 = JSON.parse(JSON.stringify(mockSafetyFileAlpha));
        fileToLoad_sf004.id = 'sf004';
        fileToLoad_sf004.projectId = 'P004';
        fileToLoad_sf004.contractorId = 'C003';
        fileToLoad_sf004.departmentId = undefined;
        fileToLoad_sf004.projectName = 'Delta Site Prep'; 
        fileToLoad_sf004.contractorName = 'QuickStart Construction';
        fileToLoad_sf004.status = 'pending'; 
        fileToLoad_sf004.complianceScore = 10; 
        fileToLoad_sf004.requiredDocuments = [...allRequiredDocuments];
        fileToLoad_sf004.uploadedDocuments = []; 
        fileToLoad_sf004.updatedAt = new Date().toISOString();
        fileToLoad = fileToLoad_sf004;
        break;
      case 'sf005': 
        let fileToLoad_sf005: SafetyFile = {
            ...JSON.parse(JSON.stringify(mockSafetyFileAlpha)),
            id: 'sf005',
            projectId: 'P005',
            contractorId: 'C001',
            departmentId: 'DEPT_B', 
            status: 'in-review',
            projectName: 'Omega Reactor Piping (Mechanical)',
            complianceScore: 70,
            uploadedDocuments: [ // A different mix of documents for this file
              { id: 'ud-omega-gl01', requiredDocumentId: 'rd_gl_01', fileName: 'Omega_LOGS.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*180).toISOString() },
              { id: 'ud-omega-gl06', requiredDocumentId: 'rd_gl_06', fileName: 'Omega_Safety_Plan.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString() },
              { id: 'ud-omega-mt02', requiredDocumentId: 'rd_mt_02', fileName: 'Omega_Med_Certs.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*90).toISOString() },
              { id: 'ud-omega-th01', requiredDocumentId: 'rd_th_01', fileName: 'Omega_Area_HIRA.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString() },
            ],
            updatedAt: new Date().toISOString(),
        };
        fileToLoad = fileToLoad_sf005;
        break;
      default: 
        let defaultFile = JSON.parse(JSON.stringify(mockSafetyFileAlpha));
            defaultFile.id = id;
            defaultFile.projectName = `Project ${id} (${mockSafetyFileAlpha.projectName})`;
            defaultFile.requiredDocuments = [...allRequiredDocuments]; 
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
    <div className="space-y-8">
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
              {Object.entries(documentSections).map(([sectionTitle, reqDocs]) => (
                <div key={sectionTitle} className="space-y-4">
                  <h3 className="text-xl font-semibold tracking-tight border-b pb-2 mb-4">{sectionTitle}</h3>
                  {reqDocs.map((reqDoc) => {
                    const uploadedDoc = getDocumentStatus(reqDoc.id);
                    if (userRole === 'contractor') {
                      return <DocumentUploadItem key={reqDoc.id} requiredDoc={reqDoc} uploadedDoc={uploadedDoc} onFileUpload={handleDocumentUpload} />;
                    }
                    return <DocumentReviewItem key={reqDoc.id} requiredDoc={reqDoc} uploadedDoc={uploadedDoc} onReview={handleDocumentReview} />;
                  })}
                </div>
              ))}
              {Object.values(documentSections).flat().length === 0 && (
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
          {userRole === 'auditor' && (
             <AiAuditingBenefitsExplained />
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
    

    



    