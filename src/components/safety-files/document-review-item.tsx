"use client";
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Check, X, Download, Eye, MessageCircle, Sparkles, RefreshCw } from 'lucide-react';
import type { RequiredDocument, UploadedDocument } from '@/types';
import { RejectionReasonDialog } from './rejection-reason-dialog';
import { summarizeDocumentContent, SummarizeDocumentContentInput } from '@/ai/flows/summarize-document-content-flow';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface DocumentReviewItemProps {
  requiredDoc: RequiredDocument;
  uploadedDoc?: UploadedDocument;
  onReview: (docId: string, status: 'approved' | 'rejected', reason?: string) => void;
}

export function DocumentReviewItem({ requiredDoc, uploadedDoc, onReview }: DocumentReviewItemProps) {
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const { toast } = useToast();

  const handleApprove = () => {
    if (uploadedDoc) {
      onReview(uploadedDoc.id, 'approved');
      setSummary(null); // Clear summary on status change
    }
  };

  const handleOpenRejectDialog = () => {
    setIsRejectionDialogOpen(true);
  };

  const handleReject = (reason: string) => {
    if (uploadedDoc) {
      onReview(uploadedDoc.id, 'rejected', reason);
      setSummary(null); // Clear summary on status change
    }
    setIsRejectionDialogOpen(false);
  };
  
  const getStatusBadgeVariant = (status?: UploadedDocument['status']) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'uploaded': return 'secondary';
      default: return 'outline';
    }
  };

  const handleSummarizeDocument = async () => {
    if (!uploadedDoc) return;
    setIsSummarizing(true);
    setSummary(null);

    // In a real app, you'd fetch document content. Here, we use mock content.
    // This mock content should be representative of what might be in the document.
    const mockDocumentText = `This is the ${uploadedDoc.fileName}. It details critical safety procedures for project operations. 
    Key sections include: 
    1. Hazard Identification and Risk Assessment. 
    2. Emergency Response Plan including evacuation routes and assembly points. 
    3. Personal Protective Equipment (PPE) requirements for all personnel on site. 
    4. Incident Reporting procedures. 
    5. Safety meeting schedules and documentation.
    All staff must undergo training on this document before commencing work. Regular audits will be performed to ensure compliance.`;
    
    const input: SummarizeDocumentContentInput = {
      documentText: mockDocumentText, // Replace with actual document content fetching in a real app
      fileName: uploadedDoc.fileName,
    };

    try {
      const result = await summarizeDocumentContent(input);
      setSummary(result.summary);
      toast({
        title: "AI Summary Generated",
        description: `Summary for ${uploadedDoc.fileName} is ready.`,
      });
    } catch (error) {
      console.error("AI Summarization Error:", error);
      toast({
        title: "AI Summarization Failed",
        description: "Could not generate summary for the document.",
        variant: "destructive",
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="flex flex-col p-4 border rounded-lg hover:shadow-md transition-shadow bg-card-foreground/5 space-y-3">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full">
        <div className="flex-1 mb-2 sm:mb-0">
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

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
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
      </div>
      
      {uploadedDoc && (
        <div className="w-full sm:w-auto mt-2 sm:mt-0">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSummarizeDocument} 
            disabled={isSummarizing}
            className="w-full sm:w-auto"
          >
            {isSummarizing ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {isSummarizing ? 'Summarizing...' : 'Summarize with AI'}
          </Button>
        </div>
      )}

      {summary && (
        <Alert className="mt-3 animate-in fade-in-50 duration-300">
          <Sparkles className="h-4 w-4" />
          <AlertTitle>AI Document Summary</AlertTitle>
          <AlertDescription className="text-sm whitespace-pre-wrap">
            {summary}
          </AlertDescription>
        </Alert>
      )}

      {uploadedDoc && <RejectionReasonDialog isOpen={isRejectionDialogOpen} onOpenChange={setIsRejectionDialogOpen} onSubmit={handleReject} />}
    </div>
  );
}
