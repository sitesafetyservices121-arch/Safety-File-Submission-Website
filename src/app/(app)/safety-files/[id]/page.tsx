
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

// Mock data for a single safety file
const mockSafetyFile: SafetyFile = {
  id: 'sf001',
  projectId: 'P001',
  contractorId: 'C001',
  auditorId: 'A001',
  status: 'in-review',
  projectName: 'Alpha Site Construction',
  contractorName: 'BuildWell Ltd.',
  auditorName: 'Jane Smith (Auditor)',
  complianceScore: 75,
  requiredDocuments: [
    { id: 'rd001', name: 'Site Safety Plan', description: 'Detailed plan covering all safety aspects.' },
    { id: 'rd002', name: 'Risk Assessment Matrix', description: 'Matrix identifying all potential risks.' },
    { id: 'rd003', name: 'Employee Induction Records', description: 'Proof of induction for all site personnel.' },
    { id: 'rd004', name: 'Medical Certificates', description: 'Valid medicals for relevant staff.', expiryTracked: true },
    { id: 'rd005', name: 'Equipment Inspection Log', description: 'Log for all major equipment.' },
  ],
  uploadedDocuments: [
    { id: 'ud001', requiredDocumentId: 'rd001', fileName: 'Site_Safety_Plan_v1.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString(), expiryDate: undefined },
    { id: 'ud002', requiredDocumentId: 'rd002', fileName: 'Risk_Assessment.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: undefined },
    { id: 'ud004', requiredDocumentId: 'rd004', fileName: 'Med_Certs_Staff.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString() },
  ],
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), 
  updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), 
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
    let fileToLoad = mockSafetyFile; 
    if (id === 'sf002') {
      fileToLoad = {
        ...mockSafetyFile, id: 'sf002', projectName: 'Beta Tower Maintenance', status: 'approved', complianceScore: 95,
        uploadedDocuments: mockSafetyFile.uploadedDocuments.map(ud => ({...ud, status: 'approved'})).concat([
             { id: 'ud003-beta', requiredDocumentId: 'rd003', fileName: 'Induction_Beta.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString() },
             { id: 'ud005-beta', requiredDocumentId: 'rd005', fileName: 'Equip_Log_Beta.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString() }
        ])
      };
    } else if (id === 'sf003') {
       fileToLoad = {
        ...mockSafetyFile, id: 'sf003', projectName: 'Gamma Pipeline Inspection', status: 'requires-action', complianceScore: 40,
        uploadedDocuments: [
            mockSafetyFile.uploadedDocuments[0], 
            { ...mockSafetyFile.uploadedDocuments[1], status: 'rejected', rejectionReason: "Missing critical risk severities." } 
        ]
      };
    } else if (id === 'sf004') {
      fileToLoad = {...mockSafetyFile, id: 'sf004', projectName: 'Delta Site Prep', status: 'pending', complianceScore: 10, uploadedDocuments: [] };
    } else if (id !== mockSafetyFile.id) { 
        fileToLoad = {...mockSafetyFile, id: id, projectName: `Project ${id} (${mockSafetyFile.projectName})`, complianceScore: mockSafetyFile.complianceScore};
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
                                (anyDocRejected || anyDocMissing || (safetyFile.status === 'in-review' && safetyFile.uploadedDocuments.length > 0));
                                
  const canRevertToInReview = userRole === 'auditor' && 
                              (safetyFile.status === 'approved' || safetyFile.status === 'requires-action');


  return (
    <div className="animate-in fade-in-50 duration-500 space-y-8">
      <PageHeader 
        title={safetyFile.projectName}
        description={`Safety File ID: ${safetyFile.id} | Contractor: ${safetyFile.contractorName}`}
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
              <ChatInterface safetyFileId={safetyFile.id} currentUserRole={userRole} />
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
                                  <span>{doc.name}</span>
                                  {doc.isUploaded && doc.expiryBadgeVariant && doc.expiryDisplayDate ? (
                                    <Badge 
                                      variant={doc.expiryBadgeVariant} 
                                      className={doc.expiryBadgeVariant === "secondary" ? "bg-yellow-500 text-black" : ""}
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
