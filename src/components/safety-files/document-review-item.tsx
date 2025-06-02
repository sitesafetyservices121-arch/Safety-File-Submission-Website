"use client";
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Check, X, Download, Eye, MessageCircle } from 'lucide-react';
import type { RequiredDocument, UploadedDocument } from '@/types';
import { RejectionReasonDialog } from './rejection-reason-dialog';

interface DocumentReviewItemProps {
  requiredDoc: RequiredDocument;
  uploadedDoc?: UploadedDocument;
  onReview: (docId: string, status: 'approved' | 'rejected', reason?: string) => void;
}

export function DocumentReviewItem({ requiredDoc, uploadedDoc, onReview }: DocumentReviewItemProps) {
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);

  const handleApprove = () => {
    if (uploadedDoc) {
      onReview(uploadedDoc.id, 'approved');
    }
  };

  const handleOpenRejectDialog = () => {
    setIsRejectionDialogOpen(true);
  };

  const handleReject = (reason: string) => {
    if (uploadedDoc) {
      onReview(uploadedDoc.id, 'rejected', reason);
    }
    setIsRejectionDialogOpen(false);
  };
  
  const getStatusBadgeVariant = (status?: UploadedDocument['status']) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'uploaded': return 'secondary'; // yellow-ish for pending review
      default: return 'outline'; // For 'pending' (not uploaded yet)
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow bg-card-foreground/5">
      <div className="flex-1 mb-4 sm:mb-0">
        <div className="flex items-center mb-1">
          <FileText className="h-5 w-5 text-primary mr-2" />
          <h4 className="font-semibold text-foreground">{requiredDoc.name}</h4>
        </div>
        {requiredDoc.description && <p className="text-xs text-muted-foreground mb-1">{requiredDoc.description}</p>}
        {uploadedDoc ? (
          <>
            <p className="text-xs text-muted-foreground">File: {uploadedDoc.fileName}</p>
            <p className="text-xs text-muted-foreground">Uploaded: {new Date(uploadedDoc.uploadedAt).toLocaleString()}</p>
             {uploadedDoc.status === 'rejected' && uploadedDoc.rejectionReason && (
              <p className="text-xs text-red-500 mt-1">Rejection Reason: {uploadedDoc.rejectionReason}</p>
            )}
            {uploadedDoc.status === 'approved' && uploadedDoc.reviewedAt && (
              <p className="text-xs text-green-500 mt-1">Approved: {new Date(uploadedDoc.reviewedAt).toLocaleString()}</p>
            )}
          </>
        ) : (
          <p className="text-xs text-muted-foreground italic">No document uploaded yet.</p>
        )}
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        {uploadedDoc && (
          <>
            <Button variant="outline" size="icon" asChild>
              <a href={uploadedDoc.fileUrl} target="_blank" rel="noopener noreferrer" title="View Document">
                <Eye className="h-4 w-4" />
              </a>
            </Button>
            <Button variant="outline" size="icon" asChild>
              <a href={uploadedDoc.fileUrl} download={uploadedDoc.fileName} title="Download Document">
                <Download className="h-4 w-4" />
              </a>
            </Button>
          </>
        )}
        <Badge variant={getStatusBadgeVariant(uploadedDoc?.status)} className="capitalize min-w-[100px] justify-center py-1">
          {uploadedDoc ? uploadedDoc.status.replace('-', ' ') : 'Pending Upload'}
        </Badge>
        {uploadedDoc && uploadedDoc.status === 'uploaded' && (
          <>
            <Button variant="outline" size="sm" className="bg-green-600 hover:bg-green-700 text-white border-green-600" onClick={handleApprove}>
              <Check className="mr-2 h-4 w-4" /> Approve
            </Button>
            <Button variant="destructive" size="sm" onClick={handleOpenRejectDialog}>
              <X className="mr-2 h-4 w-4" /> Reject
            </Button>
          </>
        )}
      </div>
      {uploadedDoc && <RejectionReasonDialog isOpen={isRejectionDialogOpen} onOpenChange={setIsRejectionDialogOpen} onSubmit={handleReject} />}
    </div>
  );
}
