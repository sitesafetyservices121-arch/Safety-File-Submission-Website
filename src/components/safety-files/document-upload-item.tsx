"use client";
import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, UploadCloud, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import type { RequiredDocument, UploadedDocument } from '@/types';
import { Progress } from '@/components/ui/progress'; // Assuming you have a Progress component

interface DocumentUploadItemProps {
  requiredDoc: RequiredDocument;
  uploadedDoc?: UploadedDocument;
  onFileUpload: (requiredDocId: string, file: File) => void;
}

export function DocumentUploadItem({ requiredDoc, uploadedDoc, onFileUpload }: DocumentUploadItemProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setUploadProgress(0);
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          onFileUpload(requiredDoc.id, file);
          setIsUploading(false);
        }
      }, 200);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getStatusInfo = () => {
    if (isUploading) return { text: 'Uploading...', icon: <RefreshCw className="h-4 w-4 animate-spin text-primary" />, color: 'bg-blue-500' };
    if (!uploadedDoc) return { text: 'Pending Upload', icon: <UploadCloud className="h-4 w-4 text-muted-foreground" />, color: 'bg-gray-500' };
    switch (uploadedDoc.status) {
      case 'uploaded': return { text: 'Pending Review', icon: <FileText className="h-4 w-4 text-yellow-500" />, color: 'bg-yellow-500' };
      case 'approved': return { text: 'Approved', icon: <CheckCircle2 className="h-4 w-4 text-green-500" />, color: 'bg-green-500' };
      case 'rejected': return { text: 'Rejected', icon: <XCircle className="h-4 w-4 text-red-500" />, color: 'bg-red-500' };
      case 'expired': return { text: 'Expired', icon: <AlertTriangle className="h-4 w-4 text-red-700" />, color: 'bg-red-700' };
      default: return { text: 'Unknown', icon: <FileText className="h-4 w-4 text-muted-foreground" />, color: 'bg-gray-500' };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow bg-card-foreground/5">
      <div className="flex-1 mb-4 sm:mb-0">
        <div className="flex items-center mb-1">
          {statusInfo.icon}
          <h4 className="ml-2 font-semibold text-foreground">{requiredDoc.name}</h4>
        </div>
        {requiredDoc.description && <p className="text-xs text-muted-foreground mb-1">{requiredDoc.description}</p>}
        {uploadedDoc?.fileName && <p className="text-xs text-muted-foreground">File: {uploadedDoc.fileName}</p>}
        {uploadedDoc?.status === 'rejected' && uploadedDoc.rejectionReason && (
          <p className="text-xs text-red-500 mt-1">Reason: {uploadedDoc.rejectionReason}</p>
        )}
      </div>
      
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Badge variant={
            uploadedDoc?.status === 'approved' ? 'default' :
            uploadedDoc?.status === 'rejected' ? 'destructive' : 'secondary'
          } 
          className="capitalize min-w-[100px] justify-center py-1"
        >
          {statusInfo.text}
        </Badge>
        {!uploadedDoc || uploadedDoc.status === 'rejected' || uploadedDoc.status === 'expired' ? (
          <Button variant="outline" size="sm" onClick={triggerFileInput} disabled={isUploading}>
            <UploadCloud className="mr-2 h-4 w-4" /> {uploadedDoc ? 'Re-upload' : 'Upload'}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" disabled>
            <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" /> Submitted
          </Button>
        )}
      </div>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf" />
      {isUploading && (
        <div className="w-full sm:w-1/3 mt-2 sm:mt-0 sm:ml-4">
          <Progress value={uploadProgress} className="h-2" />
          <p className="text-xs text-muted-foreground text-center mt-1">{uploadProgress}%</p>
        </div>
      )}
    </div>
  );
}
