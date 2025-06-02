"use client";
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, FileCheck2, FileClock, Users, AlertTriangle, PlusCircle } from "lucide-react";
import Link from "next/link";
import type { UserRole } from '@/types';

// Mock data - replace with actual data fetching
const mockDashboardData = {
  contractor: {
    pendingActions: 3,
    approvedFiles: 5,
    upcomingExpiries: 2,
  },
  auditor: {
    filesToReview: 7,
    overdueFiles: 1,
    totalContractors: 15,
  },
};

export default function DashboardPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role || 'contractor'); // Default to contractor if no role found
  }, []);

  if (!userRole) {
    return <div className="flex h-full items-center justify-center"><p>Loading dashboard...</p></div>;
  }

  const data = userRole === 'auditor' ? mockDashboardData.auditor : mockDashboardData.contractor;

  return (
    <div className="animate-in fade-in-50 duration-500">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <h1 className="text-3xl font-headline font-semibold tracking-tight">Dashboard</h1>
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
        {userRole === 'contractor' && (
          <>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Actions</CardTitle>
                <FileClock className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.pendingActions}</div>
                <p className="text-xs text-muted-foreground">Documents requiring your attention</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Files</CardTitle>
                <FileCheck2 className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.approvedFiles}</div>
                <p className="text-xs text-muted-foreground">Safety files fully compliant</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-destructive/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Expiries</CardTitle>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.upcomingExpiries}</div>
                <p className="text-xs text-muted-foreground">Documents nearing expiry date</p>
              </CardContent>
            </Card>
          </>
        )}

        {userRole === 'auditor' && (
          <>
            <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Files to Review</CardTitle>
                <FileClock className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.filesToReview}</div>
                <p className="text-xs text-muted-foreground">Safety files awaiting your approval</p>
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
            <li key={i} className="flex items-start space-x-3 p-3 bg-card-foreground/5 rounded-md">
              <div className="flex-shrink-0 pt-1">
                {i % 2 === 0 ? <FileCheck2 className="h-5 w-5 text-green-500" /> : <FileClock className="h-5 w-5 text-yellow-500" />}
              </div>
              <div>
                <p className="text-sm font-medium">
                  { userRole === 'contractor' ? `Document XYZ.pdf for Project Alpha ${i % 2 === 0 ? 'approved' : 'submitted'}.` : `New submission for Project Beta by Contractor Inc.` }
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
