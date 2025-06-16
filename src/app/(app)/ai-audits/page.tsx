
"use client";
import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Zap, Target, SearchCheck, TrendingUp, ClipboardCheck, ShieldPlus } from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/types';
import { Separator } from '@/components/ui/separator';

export default function AiAuditsPage() {
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    if (role !== 'auditor') {
      router.push('/dashboard'); // Redirect non-auditors
    }
  }, [router]);

  return (
    <div>
      <PageHeader 
        title="AI Auditing Center"
        description="Learn how our intelligent AI auditor enhances safety compliance and efficiency."
      />

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Bot className="mr-3 h-7 w-7 text-primary" /> The Power of AI Auditing
          </CardTitle>
          <CardDescription className="text-base">
            Discover how Site Safety Services's intelligent AI auditor streamlines your safety compliance process, saving time and improving accuracy.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-4 p-4 rounded-lg bg-card-foreground/5">
              <Zap className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-foreground">Unmatched Speed & Efficiency</h4>
                <p className="text-sm text-muted-foreground">AI processes safety files in minutes, not hours. This dramatically accelerates your review cycles, reduces bottlenecks, and helps get projects compliant and operational faster.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 rounded-lg bg-card-foreground/5">
              <Target className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-foreground">Consistent & Accurate Reviews</h4>
                <p className="text-sm text-muted-foreground">Eliminate human oversight and subjectivity. Our AI applies standardized checks meticulously to every document, ensuring each file is assessed against the same comprehensive criteria, every single time.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 rounded-lg bg-card-foreground/5">
              <SearchCheck className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-foreground">Proactive Issue Detection</h4>
                <p className="text-sm text-muted-foreground">Instantly flag missing documents, identify expired certifications (like medicals or COIDA letters), and spot common errors or omissions before they escalate into critical problems on site.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 rounded-lg bg-card-foreground/5">
              <TrendingUp className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-foreground">Objective Compliance Scoring</h4>
                <p className="text-sm text-muted-foreground">Receive an instant, data-driven compliance score for each safety file. This provides a clear, quantifiable measure of its completeness, adherence to requirements, and overall readiness.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4 p-4 rounded-lg bg-card-foreground/5">
              <ClipboardCheck className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-foreground">Empower Human Auditors</h4>
                <p className="text-sm text-muted-foreground">By automating routine and time-consuming checks, the AI frees up your skilled human auditors to focus on complex, high-risk areas, conduct thorough site-specific assessments, and provide valuable mentorship to contractors.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 rounded-lg bg-card-foreground/5">
              <ShieldPlus className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-lg text-foreground">Enhanced Safety Outcomes</h4>
                <p className="text-sm text-muted-foreground">More complete, accurate, and timely safety files directly contribute to a safer working environment for everyone. This helps in reducing incidents, minimizing risks, and protecting your workforce and assets.</p>
              </div>
            </div>
          </div>
          
          <Separator className="my-6" />
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Our AI Auditor is designed to be a powerful assistant in your safety management toolkit.
              While it automates many critical checks, the final approval and nuanced judgment always rest with the human auditor.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              You can trigger an AI audit for any safety file directly from its detail page to leverage these insights.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

