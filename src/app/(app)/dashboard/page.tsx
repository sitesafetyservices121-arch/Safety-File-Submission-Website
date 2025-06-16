
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, FileCheck2, FileClock, Users, AlertTriangle, PlusCircle, PieChart as PieChartIcon, ClipboardEdit, List, Building } from "lucide-react";
import Link from "next/link";
import type { UserRole, SafetyFile } from '@/types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  type ChartConfig
} from "@/components/ui/chart";
import { Badge } from '@/components/ui/badge';
import { GuidedTourWelcome } from '@/components/common/guided-tour-welcome';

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
} satisfies ChartConfig;


export default function DashboardPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userDepartmentName, setUserDepartmentName] = useState<string | null>(null);
  const [userDepartmentId, setUserDepartmentId] = useState<string | null>(null);
  const [showTour, setShowTour] = useState(false);
  const [dashboardTitle, setDashboardTitle] = useState("Dashboard");

  useEffect(() => {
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

    if (role) {
      const tourSeenKey = `hasSeenTour_${role}`;
      if (!localStorage.getItem(tourSeenKey)) {
        setShowTour(true);
      }
    }
  }, []);
  
  const handleDismissTour = () => {
    if (userRole) {
      const tourSeenKey = `hasSeenTour_${userRole}`;
      localStorage.setItem(tourSeenKey, 'true');
    }
    setShowTour(false);
  };

  const data = useMemo(() => (userRole === 'auditor' ? mockDashboardData.auditor : mockDashboardData.contractor), [userRole]);

  const actionableFilesForDisplay = useMemo(() => {
    let files: Partial<SafetyFile>[] = [];
    // Demo contractor ID for BuildWell Ltd.
    const demoContractorId = 'C001'; 
    if (userRole === 'contractor' && userDepartmentId) {
      files = mockDashboardData.auditor.actionableFiles.filter(
        file => file.contractorId === demoContractorId && file.departmentId === userDepartmentId
      );
    } else if (userRole === 'auditor') {
      files = mockDashboardData.auditor.actionableFiles;
    }
    // If contractor but no specific department, they might see all files for their company (not implemented for C001 in this demo)
    // or this list remains empty if no department-less files match C001.
    // For this demo, C001 is always associated with a department.
    return files;
  }, [userRole, userDepartmentId]);

  const filesToReviewCount = useMemo(() => {
    if (userRole === 'contractor') {
      return actionableFilesForDisplay.length;
    } else if (userRole === 'auditor') {
      return data.filesToReview || 0;
    }
    return 0;
  }, [userRole, actionableFilesForDisplay, data.filesToReview]);


  const contractorChartData = useMemo(() => [
    { status: "pending", count: data.pendingActions || 0, fill: "var(--color-pending)" },
    { status: "approved", count: data.approvedFiles || 0, fill: "var(--color-approved)" },
    { status: "expiring", count: data.upcomingExpiries || 0, fill: "var(--color-expiring)" },
  ].filter(item => item.count > 0), [data]);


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
    <div>
      {userRole && <GuidedTourWelcome isOpen={showTour} onDismiss={handleDismissTour} userRole={userRole} />}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <h1 className="text-3xl font-headline font-semibold tracking-tight">{dashboardTitle}</h1>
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Contractor View */}
        {userRole === 'contractor' && (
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
                <div className="text-2xl font-bold">{data.pendingActions}</div>
                <p className="text-xs text-muted-foreground">Documents requiring your attention{userDepartmentName ? ` in ${userDepartmentName}` : ''}</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Files</CardTitle>
                <FileCheck2 className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.approvedFiles}</div>
                <p className="text-xs text-muted-foreground">Safety files fully compliant{userDepartmentName ? ` in ${userDepartmentName}` : ''}</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-destructive/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Expiries</CardTitle>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.upcomingExpiries}</div>
                <p className="text-xs text-muted-foreground">Documents nearing expiry date{userDepartmentName ? ` for ${userDepartmentName}` : ''}</p>
              </CardContent>
            </Card>
          </>
        )}

        {/* Auditor View */}
        {userRole === 'auditor' && (
          <>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow md:col-span-2 lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Files to Review</CardTitle>
                <List className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">{data.filesToReview}</div>
                {(data.actionableFiles && data.actionableFiles.length > 0) ? (
                  <>
                    <ul className="space-y-2 text-sm">
                      {data.actionableFiles.slice(0, 3).map(file => (
                        <li key={file.id} className="p-2 rounded-md bg-muted/50 hover:bg-muted">
                          <Link href={`/safety-files/${file.id}`} className="block">
                            <div className="font-medium text-foreground group-hover:text-primary transition-colors">{file.projectName || 'Unnamed Project'}</div>
                            <div className="text-xs text-muted-foreground mb-1">Contractor: {file.contractorName || 'N/A'} {file.departmentId ? `(${file.departmentId})` : ''}</div>
                            <Badge variant={getFileStatusBadgeVariant(file.status)} className="capitalize text-xs px-1.5 py-0.5 h-auto">
                              <FileStatusIcon status={file.status} />
                              {file.status?.replace('-', ' ') || 'Unknown'}
                            </Badge>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {data.actionableFiles.length > 3 && (
                       <Button variant="link" asChild className="mt-2 px-0 text-primary">
                         <Link href="/safety-files">View all files...</Link>
                       </Button>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No files currently awaiting your review.</p>
                )}
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-destructive/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue Files</CardTitle>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.overdueFiles}</div>
                <p className="text-xs text-muted-foreground">Files past their review deadline</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Contractors</CardTitle>
                <Users className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.totalContractors}</div>
                <p className="text-xs text-muted-foreground">Contractors under your management</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
      
      {userRole === 'contractor' && contractorChartData.length > 0 && (
        <Card className="mt-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChartIcon className="mr-2 h-5 w-5 text-primary" />
              Compliance Overview {userDepartmentName ? `for ${userDepartmentName}` : ''}
            </CardTitle>
            <CardDescription>Visual summary of your safety file statuses.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ChartContainer config={contractorChartConfig} className="mx-auto aspect-square max-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={contractorChartData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={60}
                    labelLine={false}
                    label={({ cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                        const RADIAN = Math.PI / 180;
                        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                        const x = cy + radius * Math.cos(-midAngle * RADIAN);
                        const y = cy + radius * Math.sin(-midAngle * RADIAN);
                        return (
                          <text x={x} y={y} fill="white" textAnchor={x > cy ? 'start' : 'end'} dominantBaseline="central" fontSize="12px">
                            {`${(percent * 100).toFixed(0)}%`}
                          </text>
                        );
                    }}
                  >
                    {contractorChartData.map((entry) => (
                      <Cell key={`cell-${entry.status}`} fill={entry.fill} />
                    ))}
                  </Pie>
                   <ChartLegend content={<ChartLegend />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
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
            <Button variant="link" className="text-primary">View All Notifications</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
