"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, FileText, MessageSquare, UploadCloud, ShieldCheck, XCircle, Download, Bot } from 'lucide-react';
import type { SafetyFile, UserRole, UploadedDocument, RequiredDocument } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { DocumentUploadItem } from '@/components/safety-files/document-upload-item';
import { DocumentReviewItem } from '@/components/safety-files/document-review-item';
import { AiAuditSection } from '@/components/safety-files/ai-audit-section';
import { ChatInterface } from '@/components/chat/chat-interface';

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
  ],
  uploadedDocuments: [
    { id: 'ud001', requiredDocumentId: 'rd001', fileName: 'Site_Safety_Plan_v1.pdf', fileUrl: '#', status: 'uploaded', uploadedAt: new Date().toISOString(), expiryDate: undefined },
    { id: 'ud002', requiredDocumentId: 'rd002', fileName: 'Risk_Assessment.pdf', fileUrl: '#', status: 'approved', uploadedAt: new Date().toISOString(), reviewedAt: new Date().toISOString(), expiryDate: undefined },
  ],
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
  updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
};

export default function SafetyFileDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [safetyFile, setSafetyFile] = useState<SafetyFile | null>(null); // Add state for safetyFile

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    // In a real app, fetch safety file by id
    setSafetyFile(mockSafetyFile); // Use mock data
  }, [id]);

  if (!userRole || !safetyFile) {
    return <div className="flex h-full items-center justify-center"><p>Loading safety file details...</p></div>;
  }

  const getDocumentStatus = (reqDocId: string): UploadedDocument | undefined => {
    return safetyFile.uploadedDocuments.find(ud => ud.requiredDocumentId === reqDocId);
  };
  
  const overallProgress = Math.round(
    (safetyFile.uploadedDocuments.filter(d => d.status === 'approved').length / safetyFile.requiredDocuments.length) * 100
  );

  const handleDocumentUpload = (requiredDocId: string, file: File) => {
    console.log(`Uploading ${file.name} for ${requiredDocId}`);
    // Mock upload
    const newUploadedDoc: UploadedDocument = {
      id: `ud${Date.now()}`,
      requiredDocumentId: requiredDocId,
      fileName: file.name,
      fileUrl: URL.createObjectURL(file), // Temporary URL for display
      status: 'uploaded',
      uploadedAt: new Date().toISOString(),
    };
    setSafetyFile(prev => prev ? ({
      ...prev,
      uploadedDocuments: [...prev.uploadedDocuments, newUploadedDoc]
    }) : null);
  };

  const handleDocumentReview = (docId: string, newStatus: 'approved' | 'rejected', reason?: string) => {
    console.log(`Reviewing doc ${docId} to ${newStatus} ${reason ? `with reason: ${reason}` : ''}`);
     setSafetyFile(prev => prev ? ({
      ...prev,
      uploadedDocuments: prev.uploadedDocuments.map(doc => 
        doc.id === docId ? { ...doc, status: newStatus, rejectionReason: reason, reviewedAt: new Date().toISOString() } : doc
      )
    }) : null);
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
                <Badge variant={safetyFile.status === 'approved' ? 'default' : safetyFile.status === 'requires-action' ? 'destructive' : 'secondary'} className="capitalize text-sm px-3 py-1">
                  {safetyFile.status.replace('-', ' ')}
                </Badge>
                <span className="text-sm text-muted-foreground">Last Updated: {new Date(safetyFile.updatedAt).toLocaleDateString()}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p><strong className="font-medium">Auditor:</strong> {safetyFile.auditorName}</p>
              <p><strong className="font-medium">Created:</strong> {new Date(safetyFile.createdAt).toLocaleDateString()}</p>
              <div className="mt-4">
                <h4 className="font-medium mb-1">Overall Progress: {overallProgress}%</h4>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div className="bg-primary h-2.5 rounded-full" style={{ width: `${overallProgress}%` }}></div>
                </div>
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
