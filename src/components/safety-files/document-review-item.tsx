
"use client";
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Check, X, Download, Eye, Sparkles, RefreshCw, CalendarClock, AlertTriangle as AlertIcon, Info, ListChecks, SearchCheck } from 'lucide-react';
import type { RequiredDocument, UploadedDocument } from '@/types';
import type { SummarizeDocumentContentOutput } from '@/ai/flows/summarize-document-content-flow';
import dynamic from 'next/dynamic';
import { summarizeDocumentContent, SummarizeDocumentContentInput } from '@/ai/flows/summarize-document-content-flow';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const RejectionReasonDialog = dynamic(() => import('./rejection-reason-dialog').then(mod => mod.RejectionReasonDialog), { ssr: false });

interface DocumentReviewItemProps {
  requiredDoc: RequiredDocument;
  uploadedDoc?: UploadedDocument;
  onReview: (docId: string, status: 'approved' | 'rejected', reason?: string) => void;
}

function _DocumentReviewItem({ requiredDoc, uploadedDoc, onReview }: DocumentReviewItemProps) {
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<SummarizeDocumentContentOutput | null>(null);
  const [expiryStatus, setExpiryStatus] = useState<{ text: string; variant: "default" | "secondary" | "destructive" | "outline", className?: string } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (requiredDoc.expiryTracked && uploadedDoc?.expiryDate) {
      const expiry = new Date(uploadedDoc.expiryDate);
      const today = new Date();
      const thirtyDaysFromNow = new Date(new Date().setDate(today.getDate() + 30));
      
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

  const handleAnalyzeDocument = async () => {
    if (!uploadedDoc) return;
    setIsAnalyzing(true);
    
    const mockDocumentText = `Document: ${uploadedDoc.fileName}. 
    Purpose: This document outlines the comprehensive Site Safety Plan for the Alpha Site Construction project. 
    It includes sections on hazard identification (see Section 2), emergency response procedures (Section 5, contact John Doe at 555-1234), 
    and required Personal Protective Equipment (PPE) such as hard hats, safety goggles, and steel-toed boots. 
    All personnel must complete the site induction (Ref: AMSA SHERQ Induction) before starting work. 
    This plan was last reviewed on 2023-10-15 and complies with OHS Act Section 8. 
    A key HIRA (Task HIRA and register) must be consulted for all high-risk activities. 
    Equipment, like scaffolding, must be inspected daily as per CR 16(1).
    ${uploadedDoc.expiryDate ? `This document's content might be affected by its expiry on ${new Date(uploadedDoc.expiryDate).toLocaleDateString()}.` : ''}
    The current status is: ${uploadedDoc.status}.`;
    
    const input: SummarizeDocumentContentInput = {
      documentText: mockDocumentText, 
      fileName: uploadedDoc.fileName,
    };

    try {
      const result = await summarizeDocumentContent(input);
      setAiAnalysisResult(result);
      toast({
        title: aiAnalysisResult ? "AI Analysis Refreshed" : "AI Analysis Complete",
        description: `Analysis for ${uploadedDoc.fileName} is ready.`,
      });
    } catch (error) {
      console.error("AI Analysis Error:", error);
      setAiAnalysisResult(null); // Clear previous results on error
      toast({
        title: "AI Analysis Failed",
        description: "Could not analyze the document.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const documentStatusText = uploadedDoc ? uploadedDoc.status.replace('-', ' ') : 'Pending Upload';

  return (
    <div className="flex flex-col p-4 border rounded-lg hover:shadow-md transition-shadow bg-card-foreground/10 space-y-3">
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
          {/* Removed: requiredDoc.description */}
        </div>
        <Badge variant={getStatusBadgeVariant(uploadedDoc?.status)} className="capitalize min-w-[100px] justify-center py-1 h-fit self-start sm:self-center">
          {documentStatusText}
        </Badge>
      </div>

      {uploadedDoc && (
        <div className="border-t border-border/50 pt-3 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-x-4 gap-y-2">
                <div className="flex-grow">
                    <p className="text-sm font-medium text-foreground">File: {uploadedDoc.fileName}</p>
                    <p className="text-xs text-muted-foreground">Uploaded: {new Date(uploadedDoc.uploadedAt).toLocaleString()}</p>
                    {uploadedDoc.status === 'rejected' && uploadedDoc.rejectionReason && (
                        <p className="text-xs text-red-500 mt-1">Rejection Reason: {uploadedDoc.rejectionReason}</p>
                    )}
                    {uploadedDoc.status === 'approved' && uploadedDoc.reviewedAt && (
                        <p className="text-xs text-green-500 mt-1">Approved: {new Date(uploadedDoc.reviewedAt).toLocaleString()}</p>
                    )}
                </div>
                <div className="flex items-center gap-2 flex-wrap sm:justify-end w-full sm:w-auto self-start sm:self-center">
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
        
            <div className="border-t border-border/50 pt-3">
                 <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleAnalyzeDocument} 
                    disabled={isAnalyzing}
                    className="w-full sm:w-auto mb-3"
                >
                    {isAnalyzing ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    {isAnalyzing ? 'Analyzing...' : (aiAnalysisResult ? 'Refresh AI Analysis' : 'Analyze with AI')}
                </Button>

                {aiAnalysisResult && !isAnalyzing && (
                    <Alert className="mt-3 animate-in fade-in-50 duration-300 bg-background/30">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <AlertTitle className="font-semibold text-primary">AI Document Analysis</AlertTitle>
                        <AlertDescription className="text-sm space-y-3 mt-2">
                            <div>
                                <h5 className="font-medium text-foreground flex items-center"><Info className="h-4 w-4 mr-2 text-primary/80" />Purpose:</h5>
                                <p className="text-muted-foreground pl-6">{aiAnalysisResult.documentPurpose}</p>
                            </div>
                            <Separator className="my-2" />
                             <div>
                                <h5 className="font-medium text-foreground flex items-center"><ListChecks className="h-4 w-4 mr-2 text-primary/80" />Key Entities:</h5>
                                {aiAnalysisResult.keyEntities.length > 0 ? (
                                <ul className="list-disc list-inside pl-6 text-muted-foreground space-y-1">
                                    {aiAnalysisResult.keyEntities.map((entity, index) => (
                                    <li key={`entity-${index}`}><strong>{entity.type}:</strong> {entity.value}</li>
                                    ))}
                                </ul>
                                ) : <p className="pl-6 text-muted-foreground italic">No specific key entities identified by AI.</p>}
                            </div>
                            <Separator className="my-2" />
                            <div>
                                <h5 className="font-medium text-foreground flex items-center"><AlertIcon className="h-4 w-4 mr-2 text-destructive" />Potential Issues/Observations:</h5>
                                 {aiAnalysisResult.potentialComplianceIssues.length > 0 ? (
                                <ul className="list-disc list-inside pl-6 text-muted-foreground space-y-1">
                                    {aiAnalysisResult.potentialComplianceIssues.map((issue, index) => (
                                    <li key={`issue-${index}`}>{issue}</li>
                                    ))}
                                </ul>
                                ) : <p className="pl-6 text-muted-foreground italic">No immediate potential issues flagged by AI.</p>}
                            </div>
                             <Separator className="my-2" />
                            <div>
                                <h5 className="font-medium text-foreground flex items-center"><SearchCheck className="h-4 w-4 mr-2 text-primary/80" />Summary:</h5>
                                <p className="text-muted-foreground pl-6 whitespace-pre-wrap">{aiAnalysisResult.summary}</p>
                            </div>
                        </AlertDescription>
                    </Alert>
                )}
            </div>
        </div>
      )}

      {!uploadedDoc && (
         <p className="text-sm text-muted-foreground italic text-center py-2">No document uploaded by contractor yet.</p>
      )}

      {isRejectionDialogOpen && uploadedDoc && <RejectionReasonDialog isOpen={isRejectionDialogOpen} onOpenChange={setIsRejectionDialogOpen} onSubmit={handleReject} />}
    </div>
  );
}
export const DocumentReviewItem = React.memo(_DocumentReviewItem);

    