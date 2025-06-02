
"use client";
import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Bot, ListChecks, ShieldAlert, Info } from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/types';

// Mock recent AI audit summaries
const mockRecentAudits = [
  { id: 'audit001', safetyFileId: 'sf001', projectName: 'Alpha Site Construction', date: new Date(Date.now() - 1000*60*60*2).toISOString(), findings: { missing: 1, errors: 0, expired: 0 } },
  { id: 'audit002', safetyFileId: 'sf003', projectName: 'Gamma Pipeline Inspection', date: new Date(Date.now() - 1000*60*60*24).toISOString(), findings: { missing: 0, errors: 2, expired: 1 } },
];

export default function AiAuditsPage() {
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    if (role !== 'auditor') {
      router.push('/dashboard'); // Redirect non-auditors
    }
  }, [router]);

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader 
        title="AI Auditing Center"
        description="Review AI-powered audit reports and insights for safety files."
      />

      <Card className="shadow-lg mb-8">
        <CardHeader>
          <CardTitle className="flex items-center"><Info className="mr-2 h-5 w-5 text-primary" /> How AI Auditing Works</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Our AI auto-auditing tool helps you quickly identify potential issues in safety files. 
            It checks for missing documents, common errors, and expired certifications.
            You can run an AI audit directly from any safety file's detail page. 
            This page provides an overview of recent AI audit activities.
          </p>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <ListChecks className="mr-2 h-5 w-5 text-primary" />
            Recent AI Audit Summaries
          </CardTitle>
          <CardDescription>Overview of the latest AI-assisted audits.</CardDescription>
        </CardHeader>
        <CardContent>
          {mockRecentAudits.length > 0 ? (
            <ul className="space-y-4">
              {mockRecentAudits.map(audit => (
                <li key={audit.id} className="p-4 border rounded-lg bg-card-foreground/5">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                    <div>
                      <h4 className="font-semibold">{audit.projectName}</h4>
                      <p className="text-xs text-muted-foreground">Audited: {new Date(audit.date).toLocaleString()}</p>
                    </div>
                    <Button variant="outline" size="sm" asChild className="mt-2 sm:mt-0">
                      <Link href={`/safety-files/${audit.safetyFileId}#ai-audit`}>View Full Report</Link>
                    </Button>
                  </div>
                  <div className="mt-2 flex gap-4 text-sm">
                    {audit.findings.missing > 0 && <span className="text-yellow-500 flex items-center"><Bot className="h-4 w-4 mr-1" /> Missing: {audit.findings.missing}</span>}
                    {audit.findings.errors > 0 && <span className="text-red-500 flex items-center"><ShieldAlert className="h-4 w-4 mr-1" /> Errors: {audit.findings.errors}</span>}
                    {audit.findings.expired > 0 && <span className="text-destructive flex items-center"><ShieldAlert className="h-4 w-4 mr-1" /> Expired: {audit.findings.expired}</span>}
                    {audit.findings.missing === 0 && audit.findings.errors === 0 && audit.findings.expired === 0 && (
                        <span className="text-green-500">No critical issues found by AI.</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recent AI audits to display. Run an audit from a safety file page.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
