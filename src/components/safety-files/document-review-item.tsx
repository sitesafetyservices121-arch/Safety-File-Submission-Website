
"use client";
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Check, X, Download, Eye, Sparkles, RefreshCw, CalendarClock } from 'lucide-react';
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
      
      // Normalize dates to avoid time-of-day issues in comparison
      today.setHours(0, 0, 0, 0); 
      expiry.setHours(0, 0, 0, 0);
      thirtyDaysFromNow.setHours(0,0,0,0);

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
  }, [uploadedDoc?.expiryDate, requiredDoc.expiryTracked]);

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
      case 'uploaded': return 'secondary';
      default: return 'outline';
    }
  };

  const handleSummarizeDocument = async () => {
    if (!uploadedDoc) return;
    setIsSummarizing(true);
    // Do not clear previous summary immediately, only on success or if user explicitly wants to "refresh"
    // setSummary(null); 

    const mockDocumentText = `This is the ${uploadedDoc.fileName}. It details critical safety procedures for project operations. 
    Key sections include: 
    1. Hazard Identification and Risk Assessment. 
    2. Emergency Response Plan including evacuation routes and assembly points. 
    3. Personal Protective Equipment (PPE) requirements for all personnel on site. 
    4. Incident Reporting procedures. 
    5. Safety meeting schedules and documentation.
    All staff must undergo training on this document before commencing work. Regular audits will be performed to ensure compliance.
    The document expiry for ${uploadedDoc.fileName} is ${uploadedDoc.expiryDate ? new Date(uploadedDoc.expiryDate).toLocaleDateString() : 'not set'}.
    Current status of ${uploadedDoc.fileName} is ${uploadedDoc.status}.`;
    
    const input: SummarizeDocumentContentInput = {
      documentText: mockDocumentText, 
      fileName: uploadedDoc.fileName,
    };

    try {
      const result = await summarizeDocumentContent(input);
      setSummary(result.summary);
      toast({
        title: summary ? "AI Summary Refreshed" : "AI Summary Generated",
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

  const documentStatusText = uploadedDoc ? uploadedDoc.status.replace('-', ' ') : 'Pending Upload';

  return (
    <div className="flex flex-col p-4 border rounded-lg hover:shadow-md transition-shadow bg-card-foreground/5 space-y-3">
      {/* Top section: Doc Info & Expiry */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-2">
        <div className="flex-1">
          <div className="flex items-center mb-1 gap-2 flex-wrap">
            <FileText className="h-5 w-5 text-primary flex-shrink-0" />
            <h4 className="font-semibold text-foreground">{requiredDoc.name}</h4>
            {expiryStatus && (
              <Badge variant={expiryStatus.variant} className={cn("text-xs py-0.5 px-1.5 h-fit", expiryStatus.className)}>
                <CalendarClock className="h-3 w-3 mr-1" /> {expiryStatus.text}: {uploadedDoc?.expiryDate ? new Date(uploadedDoc.expiryDate).toLocaleDateString() : 'N/A'}
              </Badge>
            )}
          </div>
          {requiredDoc.description && <p className="text-xs text-muted-foreground mb-1">{requiredDoc.description}</p>}
        </div>
        <Badge variant={getStatusBadgeVariant(uploadedDoc?.status)} className="capitalize min-w-[100px] justify-center py-1 h-fit self-start sm:self-center">
          {documentStatusText}
        </Badge>
      </div>

      {/* Uploaded Doc Details & Actions */}
      {uploadedDoc && (
        <div className="border-t border-border/50 pt-3 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-2">
                <div>
                    <p className="text-sm font-medium text-foreground">File: {uploadedDoc.fileName}</p>
                    <p className="text-xs text-muted-foreground">Uploaded: {new Date(uploadedDoc.uploadedAt).toLocaleString()}</p>
                    {uploadedDoc.status === 'rejected' && uploadedDoc.rejectionReason && (
                        <p className="text-xs text-red-500 mt-1">Rejection Reason: {uploadedDoc.rejectionReason}</p>
                    )}
                    {uploadedDoc.status === 'approved' && uploadedDoc.reviewedAt && (
                        <p className="text-xs text-green-500 mt-1">Approved: {new Date(uploadedDoc.reviewedAt).toLocaleString()}</p>
                    )}
                </div>
                <div className="flex items-center gap-2 flex-wrap sm:justify-end w-full sm:w-auto">
                    <Button variant="outline" size="sm" asChild>
                        <a href={uploadedDoc.fileUrl} target="_blank" rel="noopener noreferrer" title="View Document">
                        <Eye className="mr-2 h-4 w-4" /> View
                        </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a href={uploadedDoc.fileUrl} download={uploadedDoc.fileName} title="Download Document">
                        <Download className="mr-2 h-4 w-4" /> Download
                        </a>
                    </Button>
                    {uploadedDoc.status === 'uploaded' && (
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
        
            {/* AI Summarization Section */}
            <div className="border-t border-border/50 pt-3">
                 <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleSummarizeDocument} 
                    disabled={isSummarizing}
                    className="w-full sm:w-auto"
                >
                    {isSummarizing ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    {isSummarizing ? 'Summarizing...' : (summary ? 'Refresh AI Summary' : 'Summarize with AI')}
                </Button>

                {summary && !isSummarizing && (
                    <Alert className="mt-3 animate-in fade-in-50 duration-300">
                    <Sparkles className="h-4 w-4" />
                    <AlertTitle className="font-semibold">AI Document Summary</AlertTitle>
                    <AlertDescription className="text-sm whitespace-pre-wrap">
                        {summary}
                    </AlertDescription>
                    </Alert>
                )}
            </div>
        </div>
      )}

      {!uploadedDoc && (
         <p className="text-sm text-muted-foreground italic text-center py-2">No document uploaded by contractor yet.</p>
      )}

      {uploadedDoc && <RejectionReasonDialog isOpen={isRejectionDialogOpen} onOpenChange={setIsRejectionDialogOpen} onSubmit={handleReject} />}
    </div>
  );
}

