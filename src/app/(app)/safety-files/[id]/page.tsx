
"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, FileText, MessageSquare, UploadCloud, ShieldCheck, XCircle, Download, Bot, Percent, FileClock, ClipboardEdit } from 'lucide-react';
import type { SafetyFile, UserRole, UploadedDocument, RequiredDocument } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { DocumentUploadItem } from '@/components/safety-files/document-upload-item';
import { DocumentReviewItem } from '@/components/safety-files/document-review-item';
import { AiAuditSection } from '@/components/safety-files/ai-audit-section';
import { ChatInterface } from '@/components/chat/chat-interface';
import { Progress } from '@/components/ui/progress';

// Mock data for a single safety file
const mockSafetyFile: SafetyFile = {
  id: 'sf001',
  projectId: 'P001',
  contractorId: 'C001',
  auditorId: 'A001',
  status: 'in-review',
  projectName: 'Alpha Site Construction',
  contractorName: 'BuildWell Ltd.',
  auditorName: 'Jane Doe (Auditor)',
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
    // ud003 (for rd003) is missing
    { id: 'ud004', requiredDocumentId: 'rd004', fileName: 'Med_Certs_Staff.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString(), expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString() }, // Tracked expiry
  ],
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
  updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
};

export default function SafetyFileDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [safetyFile, setSafetyFile] = useState<SafetyFile | null>(null); 

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    // Find the safety file from a larger mock list if you have one, or just use the single mock.
    // For this example, we'll assume mockSafetyFile is the one we want if its ID matches.
    // In a real app, this would be an API call: fetchSafetyFile(id).
    if (id === mockSafetyFile.id) {
        setSafetyFile(mockSafetyFile);
    } else {
        // Handle case where file isn't found, e.g., redirect or show error
        // For demo, we'll just use the mock if ID is generic, otherwise null
        if (id === 'sf002' || id === 'sf003' || id === 'sf004') { 
          // Simulate loading other files with some status variations
          const otherFileStatus = id === 'sf002' ? 'approved' : id === 'sf003' ? 'requires-action' : 'pending';
           setSafetyFile({
            ...mockSafetyFile, 
            id: id, 
            projectName: `Project for ${id}`, 
            status: otherFileStatus,
            // Adjust other fields as needed for different mock files
            uploadedDocuments: id === 'sf002' ? mockSafetyFile.uploadedDocuments.map(ud => ({...ud, status: 'approved'})) : mockSafetyFile.uploadedDocuments,
          });
        } else {
            setSafetyFile(mockSafetyFile); // Default to sf001 for any other ID for demo
        }
    }
  }, [id]);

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
    // console.log(`Uploading ${file.name} for ${requiredDocId}`); // Removed for deployment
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
      uploadedDocuments: [...prev.uploadedDocuments.filter(ud => ud.requiredDocumentId !== requiredDocId), newUploadedDoc] 
    }) : null);
  };

  const handleDocumentReview = (docId: string, newStatus: 'approved' | 'rejected', reason?: string) => {
    // console.log(`Reviewing doc ${docId} to ${newStatus} ${reason ? `with reason: ${reason}` : ''}`); // Removed for deployment
     setSafetyFile(prev => prev ? ({
      ...prev,
      uploadedDocuments: prev.uploadedDocuments.map(doc => 
        doc.id === docId ? { ...doc, status: newStatus, rejectionReason: reason, reviewedAt: new Date().toISOString() } : doc
      )
    }) : null);
  };

  const getFileStatusBadgeVariant = (status: SafetyFile['status']) => {
    switch (status) {
      case 'approved': return 'default';
      case 'requires-action': return 'destructive';
      case 'pending': return 'outline';
      default: return 'secondary'; // Covers 'in-review'
    }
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
              <div className="flex justify-between items-center">
                <Badge variant={getFileStatusBadgeVariant(safetyFile.status)} className="capitalize text-sm px-3 py-1 flex items-center">
                  <FileStatusIcon status={safetyFile.status} />
                  <span>{safetyFile.status.replace('-', ' ')}</span>
                </Badge>
                <span className="text-sm text-muted-foreground">Last Updated: {new Date(safetyFile.updatedAt).toLocaleDateString()}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p><strong className="font-medium">Auditor:</strong> {safetyFile.auditorName}</p>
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
            </CardContent>
          </Card>
          
          {userRole === 'auditor' && (
             <AiAuditSection safetyFileId={safetyFile.id} />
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
                {safetyFile.requiredDocuments.filter(d => d.expiryTracked).length > 0 ? (
                    <ul className="space-y-2">
                        {safetyFile.requiredDocuments.filter(d => d.expiryTracked).map(doc => {
                            const uploaded = getDocumentStatus(doc.id);
                            const expiryDate = uploaded?.expiryDate ? new Date(uploaded.expiryDate) : null;
                            const isExpired = expiryDate && expiryDate < new Date();
                            const isSoonToExpire = expiryDate && !isExpired && (expiryDate.getTime() - new Date().getTime()) < (30 * 24 * 60 * 60 * 1000); // 30 days

                            return (
                                <li key={doc.id} className="text-sm p-2 rounded-md bg-card-foreground/5">
                                    <div className="flex justify-between items-center">
                                      <span>{doc.name}</span>
                                      {uploaded && expiryDate ? (
                                        <Badge variant={isExpired ? "destructive" : isSoonToExpire ? "secondary" : "default"} className={isSoonToExpire ? "bg-yellow-500 text-black" : ""}>
                                            {isExpired ? 'Expired: ' : isSoonToExpire ? 'Expires Soon: ' : 'Expires: '} 
                                            {expiryDate.toLocaleDateString()}
                                        </Badge>
                                      ) : (
                                        <Badge variant="outline">Not Set/Uploaded</Badge>
                                      )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">No documents with tracked expiry dates for this file.</p>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

    
