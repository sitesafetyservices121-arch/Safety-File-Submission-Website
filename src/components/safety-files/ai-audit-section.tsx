
"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from '@/components/ui/badge';
import { Bot, AlertTriangle, ListChecks, CalendarX, RefreshCw, TrendingUp } from 'lucide-react';
import { autoAuditSafetyFile, AutoAuditSafetyFileInput, AutoAuditSafetyFileOutput } from '@/ai/flows/auto-audit-safety-file';
import { useToast } from "@/hooks/use-toast";
import { format } from 'date-fns';

interface AiAuditSectionProps {
  safetyFileId: string;
  onAuditComplete?: (newComplianceScore?: number) => void;
}

export function AiAuditSection({ safetyFileId, onAuditComplete }: AiAuditSectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<AutoAuditSafetyFileOutput | null>(null);
  const { toast } = useToast();

  const getComplianceScoreVariant = (score?: number): "default" | "secondary" | "destructive" | "outline" => {
    if (typeof score === 'undefined') return 'outline';
    if (score >= 90) return 'default';
    if (score >= 70) return 'secondary'; // Often yellow/orange
    return 'destructive';
  };

  const handleRunAudit = async () => {
    setIsLoading(true);
    setAuditResult(null);

    // Mock input for the AI flow
    // In a real app, this data would come from the actual safetyFile state
    const mockFileData = {
      documents: [
        { name: "Site Safety Plan", status: "uploaded", content_hash: "abc" }, // Present, not approved
        { name: "Risk Assessment Matrix", status: "approved", expiry_date: "2025-12-31" }, // Present, approved, not expired
        // "Employee Induction Records" is missing
        { name: "Medical Certificates", status: "uploaded", expiry_date: "2023-01-15" }, // Present, not approved, expired
        { name: "Equipment Inspection Log", status: "rejected", expiry_date: "2024-12-31"} // Present, rejected, not expired
      ],
      project_requirements_version: "1.2"
    };
    const requiredDocumentsMock = ["Site Safety Plan", "Risk Assessment Matrix", "Employee Induction Records", "Medical Certificates", "Equipment Inspection Log"];
    const currentDateFormatted = format(new Date(), 'yyyy-MM-dd');

    const input: AutoAuditSafetyFileInput = {
      fileData: JSON.stringify(mockFileData), 
      requiredDocuments: requiredDocumentsMock,
      currentDate: currentDateFormatted,
    };

    try {
      const result = await autoAuditSafetyFile(input);
      setAuditResult(result);
      toast({
        title: "AI Audit Complete",
        description: "The AI audit has finished processing.",
      });
      if (onAuditComplete && typeof result.complianceScore === 'number') {
        onAuditComplete(result.complianceScore);
      }
    } catch (error) {
      console.error("AI Audit Error:", error);
      toast({
        title: "AI Audit Failed",
        description: "An error occurred during the AI audit.",
        variant: "destructive",
      });
       if (onAuditComplete) {
        onAuditComplete(undefined); // Indicate audit failed or score not available
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bot className="mr-2 h-5 w-5 text-primary" />
          AI Auto-Auditing
        </CardTitle>
        <CardDescription>
          Utilize AI to quickly identify potential issues and calculate a compliance score for this safety file.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleRunAudit} disabled={isLoading} className="w-full mb-6">
          {isLoading ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Bot className="mr-2 h-4 w-4" />
          )}
          {isLoading ? 'Running Audit...' : 'Run AI Audit & Calculate Score'}
        </Button>

        {auditResult && (
          <div className="space-y-4 animate-in fade-in-50 duration-300">
            {typeof auditResult.complianceScore !== 'undefined' && (
                <div className="text-center mb-4">
                    <h4 className="font-semibold text-lg mb-1">AI Compliance Score:</h4>
                    <Badge variant={getComplianceScoreVariant(auditResult.complianceScore)} className="text-xl px-4 py-2">
                         <TrendingUp className="mr-2 h-5 w-5" />
                        {auditResult.complianceScore}%
                    </Badge>
                </div>
            )}
            {auditResult.missingDocuments && auditResult.missingDocuments.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-1">
                  <ListChecks className="mr-2 h-4 w-4 text-yellow-500" /> Missing Documents:
                </h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {auditResult.missingDocuments.map((doc, i) => <li key={`missing-${i}`}>{doc}</li>)}
                </ul>
              </div>
            )}
            {auditResult.errors && auditResult.errors.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-1">
                  <AlertTriangle className="mr-2 h-4 w-4 text-red-500" /> Document Issues:
                </h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {auditResult.errors.map((errDetail, i) => (
                    <li key={`error-${i}`}>{errDetail.documentName}: {errDetail.errorDescription}</li>
                  ))}
                </ul>
              </div>
            )}
            {auditResult.expiredDocuments && auditResult.expiredDocuments.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-1">
                  <CalendarX className="mr-2 h-4 w-4 text-destructive" /> Expired Documents:
                </h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {auditResult.expiredDocuments.map((doc, i) => <li key={`expired-${i}`}>{doc}</li>)}
                </ul>
              </div>
            )}
            {(!auditResult.missingDocuments || auditResult.missingDocuments.length === 0) &&
             (!auditResult.errors || auditResult.errors.length === 0) &&
             (!auditResult.expiredDocuments || auditResult.expiredDocuments.length === 0) && 
             (typeof auditResult.complianceScore === 'undefined' || auditResult.complianceScore === 100) && ( // Only show no issues if score is also 100 or not calculated
                <p className="text-sm text-green-500 text-center py-2">AI Audit found no immediate critical issues based on the defined checks.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
