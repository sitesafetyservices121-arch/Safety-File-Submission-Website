"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye, PlusCircle, Filter, Search } from 'lucide-react';
import type { SafetyFile, UserRole } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';

const mockSafetyFiles: SafetyFile[] = [
  { id: 'sf001', projectId: 'P001', contractorId: 'C001', auditorId: 'A001', status: 'in-review', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Alpha Site Construction', contractorName: 'BuildWell Ltd.' },
  { id: 'sf002', projectId: 'P002', contractorId: 'C002', auditorId: 'A001', status: 'approved', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Beta Tower Maintenance', contractorName: 'SafeFix Solutions' },
  { id: 'sf003', projectId: 'P003', contractorId: 'C001', auditorId: 'A001', status: 'requires-action', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Gamma Pipeline Inspection', contractorName: 'BuildWell Ltd.' },
].map(sf => ({
  ...sf,
  // @ts-ignore
  projectName: sf.projectName || `Project ${sf.projectId}`,
  // @ts-ignore
  contractorName: sf.contractorName || `Contractor ${sf.contractorId}`,
}));


export default function SafetyFilesPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
  }, []);

  const getStatusBadgeVariant = (status: SafetyFile['status']) => {
    switch (status) {
      case 'approved': return 'default'; // Default is usually primary, which can be blue
      case 'in-review': return 'secondary';
      case 'requires-action': return 'destructive';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };
  
  const filteredFiles = mockSafetyFiles.filter(file => {
    const matchesSearch = file.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          file.contractorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || file.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const pageActions = (
    <>
      {userRole === 'auditor' && (
        <Button asChild>
          <Link href="/safety-files/create">
            <PlusCircle className="mr-2 h-4 w-4" /> Create New File
          </Link>
        </Button>
      )}
    </>
  );

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader title="Safety Files" description="Manage and review all safety files." actions={pageActions} />
      
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Search files..." 
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Placeholder for filter button/dropdown */}
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" /> Filter
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Name</TableHead>
                <TableHead>Contractor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFiles.length > 0 ? filteredFiles.map((file) => (
                <TableRow key={file.id}>
                  <TableCell className="font-medium">{file.projectName}</TableCell>
                  <TableCell>{file.contractorName}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(file.status)} className="capitalize">
                      {file.status.replace('-', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(file.updatedAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/safety-files/${file.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View File</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    No safety files found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
