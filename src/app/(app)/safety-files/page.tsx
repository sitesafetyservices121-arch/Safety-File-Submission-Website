
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye, PlusCircle, Filter as FilterIcon, Search, CheckCircle2, ClipboardEdit, AlertTriangle, FileClock, ChevronDown, TrendingUp } from 'lucide-react';
import type { SafetyFile, UserRole } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';

const mockSafetyFilesAll: SafetyFile[] = [
  { id: 'sf001', projectId: 'P001', contractorId: 'C001', departmentId: 'DEPT_A', auditorId: 'A001', status: 'in-review', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Alpha Site Construction (Civils)', contractorName: 'BuildWell Ltd.', complianceScore: 75 },
  { id: 'sf002', projectId: 'P002', contractorId: 'C002', auditorId: 'A001', status: 'approved', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Beta Tower Maintenance', contractorName: 'SafeFix Solutions', complianceScore: 95 },
  { id: 'sf003', projectId: 'P003', contractorId: 'C001', departmentId: 'DEPT_A', auditorId: 'A001', status: 'requires-action', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Gamma Pipeline Inspection (Civils)', contractorName: 'BuildWell Ltd.', complianceScore: 40 },
  { id: 'sf004', projectId: 'P004', contractorId: 'C003', auditorId: 'A002', status: 'pending', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Delta Site Prep', contractorName: 'QuickStart Construction', complianceScore: 10 },
  { id: 'sf005', projectId: 'P005', contractorId: 'C001', departmentId: 'DEPT_B', auditorId: 'A001', status: 'in-review', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Omega Reactor Piping (Mechanical)', contractorName: 'BuildWell Ltd.', complianceScore: 60 },
  { id: 'sf006', projectId: 'P006', contractorId: 'C001', departmentId: 'DEPT_B', auditorId: 'A001', status: 'approved', requiredDocuments: [], uploadedDocuments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), projectName: 'Sigma Valve Replacement (Mechanical)', contractorName: 'BuildWell Ltd.', complianceScore: 92 },
].map(sf => ({
  ...sf,
  projectName: sf.projectName || `Project ${sf.projectId}`,
  contractorName: sf.contractorName || `Contractor ${sf.contractorId}`,
}));

const ALL_STATUSES = 'all';
const STATUS_OPTIONS: { value: SafetyFile['status'] | typeof ALL_STATUSES; label: string }[] = [
    { value: ALL_STATUSES, label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-review', label: 'In Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'requires-action', label: 'Requires Action' },
];


export default function SafetyFilesPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [displayableFiles, setDisplayableFiles] = useState<SafetyFile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<SafetyFile['status'] | typeof ALL_STATUSES>(ALL_STATUSES);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    const departmentId = localStorage.getItem('userDepartmentId');
    setUserRole(role);

    const demoContractorId = 'C001'; 

    if (role === 'contractor') {
      // Filter by contractorId first
      let contractorFiles = mockSafetyFilesAll.filter(file => file.contractorId === demoContractorId);
      // If departmentId exists for the logged-in user, further filter by department
      if (departmentId) {
        contractorFiles = contractorFiles.filter(file => file.departmentId === departmentId);
      }
      setDisplayableFiles(contractorFiles);
    } else { 
      // Auditors and other roles see all files
      setDisplayableFiles(mockSafetyFilesAll);
    }
  }, []);

  const getStatusBadgeVariant = (status: SafetyFile['status']) => {
    switch (status) {
      case 'approved': return 'default'; 
      case 'in-review': return 'secondary';
      case 'requires-action': return 'destructive';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  const getComplianceScoreVariant = (score?: number): "default" | "secondary" | "destructive" | "outline" => {
    if (typeof score === 'undefined') return 'outline';
    if (score >= 90) return 'default'; 
    if (score >= 70) return 'secondary'; 
    return 'destructive'; 
  };

  const FileStatusIcon = ({ status }: { status: SafetyFile['status'] }) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-primary-foreground" />;
      case 'in-review': return <ClipboardEdit className="mr-1.5 h-3.5 w-3.5 text-secondary-foreground" />;
      case 'requires-action': return <AlertTriangle className="mr-1.5 h-3.5 w-3.5 text-destructive-foreground" />;
      case 'pending': return <FileClock className="mr-1.5 h-3.5 w-3.5 text-foreground" />; 
      default: return null;
    }
  };
  
  const filteredFiles = useMemo(() => displayableFiles.filter(file => {
    const matchesSearch = file.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          file.contractorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (file.departmentId && file.departmentId.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === ALL_STATUSES || file.status === filterStatus;
    return matchesSearch && matchesStatus;
  }), [displayableFiles, searchTerm, filterStatus]);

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
  
  const selectedFilterLabel = STATUS_OPTIONS.find(opt => opt.value === filterStatus)?.label || 'Filter by Status';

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
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  <FilterIcon className="mr-2 h-4 w-4" /> 
                  {selectedFilterLabel}
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={filterStatus} onValueChange={(value) => setFilterStatus(value as SafetyFile['status'] | typeof ALL_STATUSES)}>
                  {STATUS_OPTIONS.map(option => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Name</TableHead>
                <TableHead>Contractor</TableHead>
                {userRole !== 'contractor' || !localStorage.getItem('userDepartmentId') && <TableHead>Department</TableHead>}
                <TableHead>Status</TableHead>
                <TableHead>Compliance Score</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFiles.length > 0 ? filteredFiles.map((file) => (
                <TableRow key={file.id}>
                  <TableCell className="font-medium">{file.projectName}</TableCell>
                  <TableCell>{file.contractorName}</TableCell>
                  {userRole !== 'contractor' || !localStorage.getItem('userDepartmentId') && <TableCell>{file.departmentId || 'N/A'}</TableCell>}
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(file.status)} className="capitalize flex items-center min-w-[130px] justify-center py-1">
                      <FileStatusIcon status={file.status} />
                      <span>{file.status.replace('-', ' ')}</span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {typeof file.complianceScore !== 'undefined' ? (
                      <Badge variant={getComplianceScoreVariant(file.complianceScore)} className="flex items-center min-w-[70px] justify-center py-1">
                         <TrendingUp className="mr-1.5 h-3.5 w-3.5" />
                        {file.complianceScore}%
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="min-w-[70px] justify-center py-1">N/A</Badge>
                    )}
                  </TableCell>
                  <TableCell>{new Date(file.updatedAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/safety-files/${file.id}`} className={cn(buttonVariants({ variant: "ghost", size: "icon" }))} title="View File">
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">View File</span>
                    </Link>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={userRole !== 'contractor' || !localStorage.getItem('userDepartmentId') ? 7 : 6} className="text-center h-24">
                    No safety files found matching your criteria{localStorage.getItem('userDepartmentName') ? ` for ${localStorage.getItem('userDepartmentName')}` : ''}.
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
