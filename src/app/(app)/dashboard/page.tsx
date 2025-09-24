
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, FileCheck2, FileClock, Users, AlertTriangle, PlusCircle, PieChart as PieChartIcon, ClipboardEdit, List, Building, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { UserRole, SafetyFile } from '@/types';
import { Badge } from '@/components/ui/badge';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const mockSafetyFilesAll: Partial<SafetyFile>[] = [
  { id: 'sf001', projectId: 'P001', contractorId: 'C001', departmentId: 'DEPT_A', auditorId: 'A001', status: 'in-review', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Alpha Site Construction (Civils)', contractorName: 'BuildWell Ltd.', complianceScore: 75 },
  { id: 'sf002', projectId: 'P002', contractorId: 'C002', auditorId: 'A001', status: 'approved', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Beta Tower Maintenance', contractorName: 'SafeFix Solutions', complianceScore: 95 },
  { id: 'sf003', projectId: 'P003', contractorId: 'C001', departmentId: 'DEPT_A', auditorId: 'A001', status: 'requires-action', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Gamma Pipeline Inspection (Civils)', contractorName: 'BuildWell Ltd.', complianceScore: 40 },
  { id: 'sf004', projectId: 'P004', contractorId: 'C003', auditorId: 'A002', status: 'pending', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Delta Site Prep', contractorName: 'QuickStart Construction', complianceScore: 10 },
  { id: 'sf005', projectId: 'P005', contractorId: 'C001', departmentId: 'DEPT_B', auditorId: 'A001', status: 'in-review', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Omega Reactor Piping (Mechanical)', contractorName: 'BuildWell Ltd.', complianceScore: 60 },
  { id: 'sf006', projectId: 'P006', contractorId: 'C001', departmentId: 'DEPT_B', auditorId: 'A001', status: 'approved', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Sigma Valve Replacement (Mechanical)', contractorName: 'BuildWell Ltd.', complianceScore: 92 },
];

const mockDashboardData = {
  contractor: {
    pendingActions: 3, 
    approvedFiles: 5,
    upcomingExpiries: 2,
  },
  auditor: {
    filesToReview: 2, 
    actionableFiles: [
      { id: 'sf001', name: 'Alpha Site Construction (Civils)', status: 'in-review', contractorName: 'BuildWell Ltd.', projectName: 'Alpha Site Construction (Civils)', departmentId: 'DEPT_A', contractorId: 'C001' },
      { id: 'sf003', name: 'Gamma Pipeline Inspection (Civils)', status: 'requires-action', contractorName: 'BuildWell Ltd.', projectName: 'Gamma Pipeline Inspection (Civils)', departmentId: 'DEPT_A', contractorId: 'C001' },
      { id: 'sf005', name: 'Omega Reactor Piping (Mechanical)', status: 'in-review', contractorName: 'BuildWell Ltd.', projectName: 'Omega Reactor Piping (Mechanical)', departmentId: 'DEPT_B', contractorId: 'C001' },
    ] as Partial<SafetyFile>[],
    overdueFiles: 1,
    totalContractors: 15,
  },
};

const contractorChartConfig = {
  pending: { label: "Pending Actions", color: "hsl(var(--chart-4))" }, 
  approved: { label: "Approved Files", color: "hsl(var(--chart-2))" }, 
  expiring: { label: "Upcoming Expiries", color: "hsl(var(--chart-1))" }, 
} as const;

const ComplianceChart = dynamic(() => import('@/components/dashboard/compliance-chart').then(mod => mod.ComplianceChart), {
  ssr: false,
  loading: () => (
    <Card className="mt-8 shadow-lg">
      <CardHeader>
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="flex justify-center items-center h-[300px]">
        <Skeleton className="h-[250px] w-[250px] rounded-full" />
      </CardContent>
    </Card>
  )
});


export default function DashboardPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userDepartmentName, setUserDepartmentName] = useState<string | null>(null);
  const [userDepartmentId, setUserDepartmentId] = useState<string | null>(null);
  const [dashboardTitle, setDashboardTitle] = useState("Dashboard");

  useEffect(() => {
    // This code now runs only on the client, after hydration
    const role = localStorage.getItem('userRole') as UserRole;
    const deptName = localStorage.getItem('userDepartmentName');
    const deptId = localStorage.getItem('userDepartmentId');

    setUserRole(role || 'contractor'); 
    setUserDepartmentName(deptName);
    setUserDepartmentId(deptId);

    if (role === 'contractor' && deptName) {
      setDashboardTitle(`Department Dashboard: ${deptName}`);
    } else {
      setDashboardTitle("Dashboard");
    }

  }, []);
  
  const data = useMemo(() => (userRole === 'auditor' ? mockDashboardData.auditor : mockDashboardData.contractor), [userRole]);

  const actionableFilesForDisplay = useMemo(() => {
    if (!userRole) return []; // Return empty array if role is not yet determined
    let files: Partial<SafetyFile>[] = [];
    const demoContractorId = 'C001'; 
    if (userRole === 'contractor' && userDepartmentId) {
      files = mockDashboardData.auditor.actionableFiles.filter(
        file => file.contractorId === demoContractorId && file.departmentId === userDepartmentId
      );
    } else if (userRole === 'auditor') {
      files = mockDashboardData.auditor.actionableFiles;
    }
    return files;
  }, [userRole, userDepartmentId]);

  const filesToReviewCount = useMemo(() => {
    if (userRole === 'contractor') {
      return actionableFilesForDisplay.length;
    } else if (userRole === 'auditor' && data) {
      return (data as any).filesToReview || 0;
    }
    return 0;
  }, [userRole, actionableFilesForDisplay, data]);


  const contractorChartData = useMemo(() => {
    if (!data) return [];
    return [
      { status: "pending", count: (data as any).pendingActions || 0, fill: "var(--color-pending)" },
      { status: "approved", count: (data as any).approvedFiles || 0, fill: "var(--color-approved)" },
      { status: "expiring", count: (data as any).upcomingExpiries || 0, fill: "var(--color-expiring)" },
    ].filter(item => item.count > 0)
  }, [data]);
  
  const overallSiteHealth = useMemo(() => {
    if (userRole !== 'auditor') return 0;
    const scores = mockSafetyFilesAll.map(file => file.complianceScore || 0);
    if (scores.length === 0) return 0;
    const totalScore = scores.reduce((acc, score) => acc + score, 0);
    return Math.round(totalScore / scores.length);
  }, [userRole]);


  if (!userRole) {
    return <div className="flex h-full items-center justify-center"><p>Loading dashboard...</p></div>;
  }

  const getFileStatusBadgeVariant = (status: SafetyFile['status'] | undefined) => {
    switch (status) {
      case 'approved': return 'default';
      case 'in-review': return 'secondary';
      case 'requires-action': return 'destructive';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  const FileStatusIcon = ({ status }: { status: SafetyFile['status'] | undefined }) => {
    switch (status) {
      case 'approved': return <FileCheck2 className="mr-1.5 h-3.5 w-3.5" />;
      case 'in-review': return <ClipboardEdit className="mr-1.5 h-3.5 w-3.5" />;
      case 'requires-action': return <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />;
      case 'pending': return <FileClock className="mr-1.5 h-3.5 w-3.5" />;
      default: return null;
    }
  };


  return (
    <div className="animate-in fade-in-50 duration-500">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <h1 className="text-3xl font-sans font-semibold tracking-tight">{dashboardTitle}</h1>
        {userRole === 'auditor' && (
          <Button asChild className="mt-4 sm:mt-0">
            <Link href="/safety-files/create">
              <PlusCircle className="mr-2 h-4 w-4" /> Create Safety File
            </Link>
          </Button>
        )}
         {userRole === 'contractor' && (
          <Button asChild className="mt-4 sm:mt-0">
            <Link href="/employees">
              <Users className="mr-2 h-4 w-4" /> Manage Employees
            </Link>
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Contractor View */}
        {userRole === 'contractor' && data && (
          <>
             <Card className="shadow-lg hover:shadow-primary/20 transition-shadow md:col-span-2 lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {userDepartmentName ? `${userDepartmentName} Files to Review` : "Files to Review"}
                </CardTitle>
                <List className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">{filesToReviewCount}</div>
                {(actionableFilesForDisplay && actionableFilesForDisplay.length > 0) ? (
                  <>
                    <ul className="space-y-2 text-sm">
                      {actionableFilesForDisplay.slice(0, 3).map(file => (
                        <li key={file.id} className="p-2 rounded-md bg-muted/50 hover:bg-muted">
                          <Link href={`/safety-files/${file.id}`} className="block">
                            <div className="font-medium text-foreground group-hover:text-primary transition-colors">{file.projectName || 'Unnamed Project'}</div>
                            <Badge variant={getFileStatusBadgeVariant(file.status)} className="capitalize text-xs px-1.5 py-0.5 h-auto mt-1">
                              <FileStatusIcon status={file.status} />
                              {file.status?.replace('-', ' ') || 'Unknown'}
                            </Badge>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {actionableFilesForDisplay.length > 3 && (
                       <Button variant="link" asChild className="mt-2 px-0 text-primary">
                         <Link href="/safety-files">View all department files...</Link>
                       </Button>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No files currently awaiting your review {userDepartmentName ? `in ${userDepartmentName}` : 'for your company'}.</p>
                )}
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Actions</CardTitle>
                <FileClock className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(data as any).pendingActions}</div>
                <p className="text-xs text-muted-foreground">Documents requiring your attention{userDepartmentName ? ` in ${userDepartmentName}` : ''}</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Files</CardTitle>
                <FileCheck2 className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(data as any).approvedFiles}</div>
                <p className="text-xs text-muted-foreground">Safety files fully compliant{userDepartmentName ? ` in ${userDepartmentName}` : ''}</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-destructive/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Expiries</CardTitle>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(data as any).upcomingExpiries}</div>
                <p className="text-xs text-muted-foreground">Documents nearing expiry date{userDepartmentName ? ` for ${userDepartmentName}` : ''}</p>
              </CardContent>
            </Card>
          </>
        )}

        {/* Auditor View */}
        {userRole === 'auditor' && data && (
          <>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Files to Review</CardTitle>
                <List className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">{(data as any).filesToReview}</div>
                 <ul className="space-y-1 text-sm">
                  {(data as any).actionableFiles.slice(0, 1).map((file: Partial<SafetyFile>) => (
                    <li key={file.id} className="p-1 rounded-md">
                        <div className="font-medium text-foreground transition-colors">{file.projectName || 'Unnamed Project'}</div>
                        <Badge variant={getFileStatusBadgeVariant(file.status)} className="capitalize text-xs px-1.5 py-0.5 h-auto mt-1">
                          <FileStatusIcon status={file.status} />
                          {file.status?.replace('-', ' ') || 'Unknown'}
                        </Badge>
                    </li>
                  ))}
                </ul>
                <Button variant="link" asChild className="mt-1 px-0 h-auto py-0 text-primary">
                  <Link href="/safety-files">View all files...</Link>
                </Button>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overall Site Health</CardTitle>
                    <ShieldCheck className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{overallSiteHealth}%</div>
                    <p className="text-xs text-muted-foreground">Average compliance across all sites</p>
                </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-destructive/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue Files</CardTitle>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(data as any).overdueFiles}</div>
                <p className="text-xs text-muted-foreground">Files past their review deadline</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Contractors</CardTitle>
                <Users className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(data as any).totalContractors}</div>
                <p className="text-xs text-muted-foreground">Contractors under your management</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
      
      {userRole === 'contractor' && (
        <ComplianceChart 
          chartData={contractorChartData}
          chartConfig={contractorChartConfig}
          departmentName={userDepartmentName}
        />
      )}


      <Card className="mt-8 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="mr-2 h-5 w-5 text-primary" />
            Recent Notifications
          </CardTitle>
          <CardDescription>Stay updated with the latest activities.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {[1,2,3].map(i => (
            <li key={i} className="flex items-start space-x-3 p-4 border border-border/50 rounded-lg bg-card-foreground/10 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex-shrink-0 pt-1">
                {i % 2 === 0 ? <FileCheck2 className="h-5 w-5 text-green-500" /> : <FileClock className="h-5 w-5 text-yellow-500" />}
              </div>
              <div>
                <p className="text-sm font-medium">
                  { userRole === 'contractor' ? `Document XYZ.pdf for Project Alpha (Dept: ${userDepartmentName || 'General'}) ${i % 2 === 0 ? 'approved' : 'submitted'}.` : `New submission for Project Beta by Contractor Inc.` }
                </p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
            </li>
            ))}
          </ul>
          <div className="mt-4 text-center">
            <Button variant="link" className="text-primary" disabled>View All Notifications</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
