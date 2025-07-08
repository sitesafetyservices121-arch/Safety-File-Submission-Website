
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, FileText, MessageSquare, UploadCloud, ShieldCheck, XCircle, Download, Bot, Percent, FileClock, ClipboardEdit, CheckCircle, RotateCcw, TrendingUp } from 'lucide-react';
import type { SafetyFile, UserRole, UploadedDocument, RequiredDocument } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { DocumentUploadItem } from '@/components/safety-files/document-upload-item';
import { DocumentReviewItem } from '@/components/safety-files/document-review-item';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const AiAuditSection = dynamic(() => import('@/components/safety-files/ai-audit-section').then(mod => mod.AiAuditSection), {
  ssr: false,
  loading: () => (
    <Card className="shadow-lg">
      <CardHeader>
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-full" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  ),
});

const AiAuditingBenefitsExplained = dynamic(() => import('@/components/safety-files/ai-auditing-benefits-explained').then(mod => mod.AiAuditingBenefitsExplained), {
  ssr: false,
  loading: () => (
    <Card className="shadow-lg">
      <CardHeader>
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-full" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </CardContent>
    </Card>
  ),
});

const ChatInterface = dynamic(() => import('@/components/chat/chat-interface').then(mod => mod.ChatInterface), {
  ssr: false,
  loading: () => (
     <Card className="shadow-lg">
        <CardHeader>
            <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
            <div className="flex flex-col h-[400px] justify-between">
                <div className="space-y-4">
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-12 w-3/4 self-end" />
                </div>
                <Skeleton className="h-10 w-full" />
            </div>
        </CardContent>
     </Card>
  ),
});


// New document sections structure for showcase
const documentSections: { [key: string]: RequiredDocument[] } = {
  'General & Legal': [
    { id: 'gen_01', name: 'Agreement' },
    { id: 'gen_02', name: 'Section 37.2 Agreement (Principal contractor)' },
    { id: 'gen_03', name: 'Section 37.2 Agreement (Sub-contractors)' },
    { id: 'gen_04', name: 'Technical and SHE scope as defined in the RFQ (CM02)' },
    { id: 'gen_05', name: 'Purchase order' },
    { id: 'gen_06', name: '2026-1-1' },
    { id: 'gen_07', name: 'Letter of Good Standing', expiryTracked: true },
    { id: 'gen_08', name: '2026-3-30' },
  ],
  'Medical and Training': [
    { id: 'med_01', name: 'ID / Passport Copy' },
    { id: 'med_02', name: 'Medical fitness certificates', expiryTracked: true },
    { id: 'med_03', name: 'SHERQ Induction' },
    { id: 'med_04', name: 'Competency Letter' },
    { id: 'med_05', name: 'FPS Training Permit Receiver' },
    { id: 'med_06', name: 'Permit to Work Skills (Online Theory)' },
    { id: 'med_07', name: 'Permit to Work Skills (Practical)' },
    { id: 'med_08', name: 'Gas and Confined Space Skills (Online Theory)' },
    { id: 'med_09', name: 'Gas and Confined Space Skills (Practical)' },
    { id: 'med_10', name: 'Area and Task HIRA' },
    { id: 'med_11', name: 'FPS Training Permit Executers' },
    { id: 'med_12', name: 'Permit to work Basic' },
    { id: 'med_13', name: 'Gas and Confined Space Basic' },
    { id: 'med_14', name: 'General FPS Training' },
    { id: 'med_15', name: 'Working at Heights' },
    { id: 'med_16', name: 'Isolation and Lock out' },
    { id: 'med_17', name: 'Breathing apparatus' },
    { id: 'med_18', name: 'Plant Specific Induction' },
    { id: 'med_19', name: 'Electrical Safety' },
  ],
  'Appointments made by Client': [
    { id: 'client_app_01', name: '5 (1) (k) Principal contractor' },
    { id: 'client_app_02', name: '5 (5) Agent (Only at Project as required according to CR 5 (5))' },
    { id: 'client_app_03', name: 'Permit Receiver appointment' },
    { id: 'client_app_04', name: 'Permit Receiver for Confined Spaces appointment' },
    { id: 'client_app_05', name: 'Permit Receiver for working at a gas hazardous area appointment' },
  ],
  'Appointments made by contractor': [
    { id: 'con_app_01', name: '16.1 CEO' },
    { id: 'con_app_02', name: '16.2 Assistant to CEO' },
    { id: 'con_app_03', name: '8 (2)(i) Supervisor' },
    { id: 'con_app_04', name: '17 SHE Representative' },
    { id: 'con_app_05', name: 'CR 8(1) Construction manager' },
    { id: 'con_app_06', name: 'CR 8(2) Assistant construction manager' },
    { id: 'con_app_07', name: 'CR 8(5) Safety officer' },
    { id: 'con_app_08', name: 'CR 8(7) Construction supervisor' },
    { id: 'con_app_09', name: 'CR 8(8) Assistant construction supervisor' },
    { id: 'con_app_10', name: 'CR 9(1) Risk assessor' },
    { id: 'con_app_11', name: 'CR 13(1)(a) Excavation supervisor' },
    { id: 'con_app_12', name: 'CR 13 (2) Excavation work for use of explosives' },
    { id: 'con_app_13', name: 'CR 14(1) Demolishing work' },
    { id: 'con_app_14', name: 'CR 16 (1) Scaffolding erector/Team leader/Inspector' },
    { id: 'con_app_15', name: 'CR 17(1) Suspended platform supervisor' },
    { id: 'con_app_16', name: 'CR 19 (8a) Material Hoist inspector' },
    { id: 'con_app_17', name: 'CR 20(1) Bulk Mixing plant supervisor' },
    { id: 'con_app_18', name: 'CR 21(2)(b) and (g)(i) Hilti gun user and issuer' },
    { id: 'con_app_19', name: 'CR 24 Electrical Installation supervisor' },
    { id: 'con_app_20', name: 'CR 28(a) Stacking and storage supervisor' },
    { id: 'con_app_21', name: 'CR 29(h) Firefighting equipment inspector' },
    { id: 'con_app_22', name: 'Firefighter Appointment' },
    { id: 'con_app_23', name: 'GSR 3: First aider (one first aider for 10 workers)' },
    { id: 'con_app_24', name: 'CR 7(1)(v) Sub-contractor' },
    { id: 'con_app_25', name: '12(1) Temporary work designer' },
    { id: 'con_app_26', name: 'Fall Protection Plan Developer' },
  ],
  'Communication & Procedures': [
    { id: 'comm_01', name: 'Index list of FPS procedures [CM01]' },
    { id: 'comm_02', name: 'SHE contractor requirements and expectations' },
    { id: 'comm_03', name: 'Contractor`s Emergency plan' },
    { id: 'comm_04', name: 'Emergency drill/desktop evacuation reports' },
    { id: 'comm_05', name: 'Site/Business Unit and Plant specific Emergency plan' },
    { id: 'comm_06', name: 'Contractor`s Health and Safety Plan' },
    { id: 'comm_07', name: 'Safe working procedures' },
    { id: 'comm_08', name: 'Plant area HIRA from Client' },
    { id: 'comm_09', name: 'Task HIRA and register' },
    { id: 'comm_10', name: 'Fall protection plan' },
    { id: 'comm_11', name: 'Incident reports' },
    { id: 'comm_12', name: 'Other meetings / reports' },
    { id: 'comm_13', name: 'Vehicle and Driving Plan' },
  ],
  'Contractor Preparation': [
    { id: 'prep_01', name: 'Notification of construction work (CR Annexure 2)' },
    { id: 'prep_02', name: 'Application for construction work permit (CR Annexure 1)' },
    { id: 'prep_03', name: 'Method Statement' },
    { id: 'prep_04', name: 'Site establishment meeting [CM04]' },
  ],
  'Daily Working File Compliances': [
    { id: 'daily_01', name: 'Toolbox talks' },
    { id: 'daily_02', name: 'Daily task specific HIRA' },
    { id: 'daily_03', name: 'Rigging study (lift plan)' },
    { id: 'daily_04', name: 'Task specific observations' },
    { id: 'daily_05', name: 'Tools and equipment inspection registers' },
    { id: 'daily_06', name: 'Safety Harness Inspection Register' },
  ],
  'Evaluation': [
    { id: 'eval_01', name: '30 Days Audit' },
    { id: 'eval_02', name: 'Less than 30 days audit' },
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
  complianceScore: 65, 
  requiredDocuments: allRequiredDocuments,
  uploadedDocuments: [
    { id: 'ud-alpha-gen07', requiredDocumentId: 'gen_07', fileName: 'Alpha_LOGS_Expired.pdf', fileUrl: '#', status: 'rejected', rejectionReason: "Certificate has expired. Please upload a current one.", uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString() },
    { id: 'ud-alpha-gen02', requiredDocumentId: 'gen_02', fileName: 'Alpha_37_2_Agreement.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString() },
    { id: 'ud-alpha-comm06', requiredDocumentId: 'comm_06', fileName: 'Alpha_Safety_Plan_v1.2.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString() },
    { id: 'ud-alpha-med02', requiredDocumentId: 'med_02', fileName: 'Alpha_Med_Certs_Team.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25).toISOString() },
    { id: 'ud-alpha-daily02', requiredDocumentId: 'daily_02', fileName: 'Alpha_Daily_HIRA_2024-07-25.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(), reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString() }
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
                 { id: 'ud-gamma-gen07', requiredDocumentId: 'gen_07', fileName: 'Gamma_LOGS.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*50).toISOString() },
                 { id: 'ud-gamma-gen02', requiredDocumentId: 'gen_02', fileName: 'Gamma_Agreement_v0.5.pdf', fileUrl: '#', status: 'rejected', rejectionReason: 'Agreement is not signed.', uploadedAt: new Date().toISOString() },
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
              { id: 'ud-omega-gen07', requiredDocumentId: 'gen_07', fileName: 'Omega_LOGS.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*180).toISOString() },
              { id: 'ud-omega-comm06', requiredDocumentId: 'comm_06', fileName: 'Omega_Safety_Plan.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString() },
              { id: 'ud-omega-med02', requiredDocumentId: 'med_02', fileName: 'Omega_Med_Certs.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*90).toISOString() },
              { id: 'ud-omega-prep03', requiredDocumentId: 'prep_03', fileName: 'Omega_Method_Statement.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString() },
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

  const progressStats = useMemo(() => {
    if (!safetyFile) return {
      contractorUploadProgress: 0,
      auditorReviewProgress: 0,
      overallApprovalProgress: 0,
      uploadedRequiredDocsCount: 0,
      reviewedUploadedDocsCount: 0,
      approvedDocsCount: 0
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
    
    return {
      contractorUploadProgress,
      auditorReviewProgress,
      overallApprovalProgress,
      uploadedRequiredDocsCount,
      reviewedUploadedDocsCount,
      approvedDocsCount
    };
  }, [safetyFile]);


  if (!userRole || !safetyFile) {
    return <div className="flex h-full items-center justify-center"><p>Loading safety file details...</p></div>;
  }
  
  const getDocumentStatus = (reqDocId: string): UploadedDocument | undefined => {
    return safetyFile.uploadedDocuments.find(ud => ud.requiredDocumentId === reqDocId);
  };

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
                  Contractor Upload Status: {progressStats.contractorUploadProgress}%
                </h4>
                <Progress value={progressStats.contractorUploadProgress} className="h-2" aria-label={`Contractor upload progress ${progressStats.contractorUploadProgress}%`} />
                <p className="text-xs text-muted-foreground mt-0.5">
                  {progressStats.uploadedRequiredDocsCount} of {safetyFile.requiredDocuments.length} required documents uploaded.
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-1 text-sm flex items-center">
                  <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
                  Auditor Review Status: {progressStats.auditorReviewProgress}%
                </h4>
                <Progress value={progressStats.auditorReviewProgress} className="h-2" aria-label={`Auditor review progress ${progressStats.auditorReviewProgress}%`} />
                 <p className="text-xs text-muted-foreground mt-0.5">
                  {progressStats.reviewedUploadedDocsCount} of {safetyFile.uploadedDocuments.length} uploaded documents reviewed.
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-1 text-sm flex items-center">
                  <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                  Final Approval Status: {progressStats.overallApprovalProgress}%
                </h4>
                <Progress value={progressStats.overallApprovalProgress} className="h-2 bg-green-500/30 [&>div]:bg-green-500" aria-label={`Final approval progress ${progressStats.overallApprovalProgress}%`} />
                <p className="text-xs text-muted-foreground mt-0.5">
                  {progressStats.approvedDocsCount} of {safetyFile.requiredDocuments.length} required documents fully approved.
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
    

    



    


    

