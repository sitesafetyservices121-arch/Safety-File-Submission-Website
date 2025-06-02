"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, AlertTriangle, ListChecks, CalendarX, RefreshCw } from 'lucide-react';
import { autoAuditSafetyFile, AutoAuditSafetyFileInput, AutoAuditSafetyFileOutput } from '@/ai/flows/auto-audit-safety-file';
import { useToast } from "@/hooks/use-toast";

interface AiAuditSectionProps {
  safetyFileId: string;
  // In a real app, you'd pass actual file data or fetch it.
  // For now, we'll use mock data based on the ID.
}

export function AiAuditSection({ safetyFileId }: AiAuditSectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<AutoAuditSafetyFileOutput | null>(null);
  const { toast } = useToast();

  const handleRunAudit = async () => {
    setIsLoading(true);
    setAuditResult(null);

    // Mock input for the AI flow
    const mockFileData = {
      documents: [
        { name: "Site Safety Plan", status: "uploaded", content_hash: "abc" },
        { name: "Risk Assessment Matrix", status: "approved", expiry_date: "2025-12-31" },
        // Missing "Employee Induction Records"
        { name: "Medical Certificates", status: "uploaded", expiry_date: "2023-01-15" }, // Expired
      ],
      project_requirements_version: "1.2"
    };

    const input: AutoAuditSafetyFileInput = {
      fileData: JSON.stringify(mockFileData), // Simulate file data for AI
      requiredDocuments: ["Site Safety Plan", "Risk Assessment Matrix", "Employee Induction Records", "Medical Certificates"],
    };

    try {
      const result = await autoAuditSafetyFile(input);
      setAuditResult(result);
      toast({
        title: "AI Audit Complete",
        description: "The AI audit has finished processing.",
      });
    } catch (error) {
      console.error("AI Audit Error:", error);
      toast({
        title: "AI Audit Failed",
        description: "An error occurred during the AI audit.",
        variant: "destructive",
      });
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
          Utilize AI to quickly identify potential issues in this safety file.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleRunAudit} disabled={isLoading} className="w-full mb-6">
          {isLoading ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Bot className="mr-2 h-4 w-4" />
          )}
          Run AI Audit
        </Button>

        {auditResult && (
          <div className="space-y-4 animate-in fade-in-50 duration-300">
            {auditResult.missingDocuments.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-1">
                  <ListChecks className="mr-2 h-4 w-4 text-yellow-500" /> Missing Documents:
                </h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {auditResult.missingDocuments.map((doc, i) => <li key={i}>{doc}</li>)}
                </ul>
              </div>
            )}
            {auditResult.errors.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-1">
                  <AlertTriangle className="mr-2 h-4 w-4 text-red-500" /> Document Errors:
                </h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {auditResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              </div>
            )}
            {auditResult.expiredDocuments.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-1">
                  <CalendarX className="mr-2 h-4 w-4 text-destructive" /> Expired Documents:
                </h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {auditResult.expiredDocuments.map((doc, i) => <li key={i}>{doc}</li>)}
                </ul>
              </div>
            )}
            {auditResult.missingDocuments.length === 0 && auditResult.errors.length === 0 && auditResult.expiredDocuments.length === 0 && (
                <p className="text-sm text-green-500 text-center py-2">AI Audit found no immediate issues.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
