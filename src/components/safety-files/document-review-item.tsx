
"use client";
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Check, X, Download, Eye, MessageCircle, Sparkles, RefreshCw, CalendarClock } from 'lucide-react';
import type { RequiredDocument, UploadedDocument } from '@/types';
import { RejectionReasonDialog } from './rejection-reason-dialog';
import { summarizeDocumentContent, SummarizeDocumentContentInput } from '@/ai/flows/summarize-document-content-flow';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from '@/lib/utils';

interface DocumentReviewItemProps {
  requiredDoc: RequiredDocument;
  uploadedDoc?: UploadedDocument;
  onReview: (docId: string, status: 'approved' | 'rejected', reason?: string) => void;
}

export function DocumentReviewItem({ requiredDoc, uploadedDoc, onReview }: DocumentReviewItemProps) {
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [expiryStatus, setExpiryStatus] = useState<{ text: string; variant: "default" | "secondary" | "destructive" | "outline", className?: string } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (requiredDoc.expiryTracked && uploadedDoc?.expiryDate) {
      const expiry = new Date(uploadedDoc.expiryDate);
      const today = new Date();
      const thirtyDaysFromNow = new Date(new Date().setDate(today.getDate() + 30));
      today.setHours(0,0,0,0); 
      expiry.setHours(0,0,0,0);

      if (expiry < today) {
        setExpiryStatus({ text: 'Expired', variant: 'destructive' });
      } else if (expiry < thirtyDaysFromNow) {
        setExpiryStatus({ text: 'Expires Soon', variant: 'secondary', className: 'bg-yellow-500 text-black hover:bg-yellow-500/90' });
      } else {
        setExpiryStatus({ text: 'Valid', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-600/90' });
      }
    } else {
      setExpiryStatus(null);
    }
  }, [uploadedDoc, requiredDoc.expiryTracked]);

  const handleApprove = () => {
    if (uploadedDoc) {
      onReview(uploadedDoc.id, 'approved');
      setSummary(null); 
    }
  };

  const handleOpenRejectDialog = () => {
    setIsRejectionDialogOpen(true);
  };

  const handleReject = (reason: string) => {
    if (uploadedDoc) {
      onReview(uploadedDoc.id, 'rejected', reason);
      setSummary(null); 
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

    const mockDocumentText = `This is the ${uploadedDoc.fileName}. It details critical safety procedures for project operations. 
    Key sections include: 
    1. Hazard Identification and Risk Assessment. 
    2. Emergency Response Plan including evacuation routes and assembly points. 
    3. Personal Protective Equipment (PPE) requirements for all personnel on site. 
    4. Incident Reporting procedures. 
    5. Safety meeting schedules and documentation.
    All staff must undergo training on this document before commencing work. Regular audits will be performed to ensure compliance.`;
    
    const input: SummarizeDocumentContentInput = {
      documentText: mockDocumentText, 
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
          <div className="flex items-center mb-1 gap-2">
            <FileText className="h-5 w-5 text-primary mr-0" /> {/* Adjusted margin */}
            <h4 className="font-semibold text-foreground">{requiredDoc.name}</h4>
            {expiryStatus && (
              <Badge variant={expiryStatus.variant} className={cn("text-xs py-0.5 px-1.5", expiryStatus.className)}>
                <CalendarClock className="h-3 w-3 mr-1" /> {expiryStatus.text}
              </Badge>
            )}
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
