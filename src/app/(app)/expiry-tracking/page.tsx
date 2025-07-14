
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CalendarCheck2, Search, Clock, ListChecks, CheckCircle, ShieldAlert as ExpiredIcon } from 'lucide-react';
import type { Employee, SafetyFile, UploadedDocument, UserRole } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ExpirableItem {
  id: string;
  name: string;
  type: 'Employee Certification' | 'Safety Document';
  relatedTo: string; 
  relatedToId: string; 
  expiryDate: string;
  status: 'valid' | 'expiring_soon' | 'expired';
}

const mockEmployees: Employee[] = [
  { id: 'emp001', name: 'John Doe', role: 'Site Supervisor', medicalCertificateExpiry: new Date(Date.now() + 1000*60*60*24*25).toISOString(), inductionExpiry: new Date(Date.now() + 1000*60*60*24*80).toISOString(), contractorId: 'C001' },
  { id: 'emp002', name: 'Alice Smith', role: 'Machine Operator', medicalCertificateExpiry: new Date(Date.now() - 1000*60*60*24*5).toISOString(), contractorId: 'C001' },
  { id: 'emp003', name: 'Robert Miles', role: 'Crane Operator', inductionExpiry: new Date(Date.now() + 1000*60*60*24*150).toISOString(), contractorId: 'C002'},
];

const mockSafetyFilesData: Partial<SafetyFile>[] = [
    { id: 'sf001', projectName: 'Alpha Site Construction', contractorId: 'C001', uploadedDocuments: [
        { id: 'ud003', requiredDocumentId: 'rd003', fileName: 'CraneOperatorCert_SF1.pdf', status: 'approved', expiryDate: new Date(Date.now() + 1000*60*60*24*15).toISOString(), uploadedAt: new Date().toISOString() } as UploadedDocument,
    ]},
    { id: 'sf002', projectName: 'Beta Tower Maintenance', contractorId: 'C002', uploadedDocuments: [
        { id: 'ud004', requiredDocumentId: 'rd004', fileName: 'WorkPermit_SF2.pdf', status: 'approved', expiryDate: new Date(Date.now() - 1000*60*60*24*2).toISOString(), uploadedAt: new Date().toISOString() } as UploadedDocument,
    ]},
    { id: 'sf003', projectName: 'Gamma Pipeline Inspection', contractorId: 'C001', uploadedDocuments: [
        { id: 'ud005', requiredDocumentId: 'rd005', fileName: 'HotWorkPermit_SF3.pdf', status: 'approved', expiryDate: new Date(Date.now() + 1000*60*60*24*45).toISOString(), uploadedAt: new Date().toISOString() } as UploadedDocument,
    ]},
];

const processExpirableItems = (role: UserRole | null, contractorIdFilter?: string): ExpirableItem[] => {
  const items: ExpirableItem[] = [];
  const today = new Date();
  const thirtyDaysFromNow = new Date(new Date().setDate(today.getDate() + 30));

  const employeesToProcess = role === 'contractor' && contractorIdFilter 
    ? mockEmployees.filter(emp => emp.contractorId === contractorIdFilter)
    : mockEmployees;

  employeesToProcess.forEach(emp => {
    if (emp.medicalCertificateExpiry) {
      const expiry = new Date(emp.medicalCertificateExpiry);
      items.push({
        id: `${emp.id}-med`, name: 'Medical Certificate', type: 'Employee Certification',
        relatedTo: emp.name, relatedToId: emp.id, expiryDate: emp.medicalCertificateExpiry,
        status: expiry < today ? 'expired' : expiry < thirtyDaysFromNow ? 'expiring_soon' : 'valid',
      });
    }
    if (emp.inductionExpiry) {
      const expiry = new Date(emp.inductionExpiry);
      items.push({
        id: `${emp.id}-ind`, name: 'Site Induction', type: 'Employee Certification',
        relatedTo: emp.name, relatedToId: emp.id, expiryDate: emp.inductionExpiry,
        status: expiry < today ? 'expired' : expiry < thirtyDaysFromNow ? 'expiring_soon' : 'valid',
      });
    }
  });
  
  const safetyFilesToProcess = role === 'contractor' && contractorIdFilter
    ? mockSafetyFilesData.filter(sf => sf.contractorId === contractorIdFilter)
    : mockSafetyFilesData;

  safetyFilesToProcess.forEach(sf => {
    sf.uploadedDocuments?.forEach(doc => {
      if (doc.expiryDate) {
        const expiry = new Date(doc.expiryDate);
        items.push({
          id: doc.id, name: doc.fileName, type: 'Safety Document',
          relatedTo: sf.projectName || 'Unknown Project', relatedToId: sf.id || 'unknown', expiryDate: doc.expiryDate,
          status: expiry < today ? 'expired' : expiry < thirtyDaysFromNow ? 'expiring_soon' : 'valid',
        });
      }
    });
  });
  return items.sort((a,b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
};

export default function ExpiryTrackingPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [expirableItems, setExpirableItems] = useState<ExpirableItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    // Mock contractor ID, in real app get from user session
    const contractorId = role === 'contractor' ? 'C001' : undefined; 
    setExpirableItems(processExpirableItems(role, contractorId));
  }, []);
  
  const filteredItems = useMemo(() => expirableItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.relatedTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.type.toLowerCase().includes(searchTerm.toLowerCase())
  ), [expirableItems, searchTerm]);

  const getStatusBadge = (status: ExpirableItem['status']) => {
    switch (status) {
      case 'expired': return <Badge variant="destructive" className="capitalize">Expired</Badge>;
      case 'expiring_soon': return <Badge variant="secondary" className="bg-yellow-500 text-black capitalize">Expiring Soon</Badge>;
      case 'valid': return <Badge variant="default" className="bg-green-600 text-white capitalize">Valid</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };
  
  const getLinkForItem = (item: ExpirableItem) => {
    if (item.type === 'Employee Certification') return `/employees`; 
    return `/safety-files/${item.relatedToId}`;
  };

  const summaryStats = useMemo(() => ({
    total: filteredItems.length,
    expired: filteredItems.filter(item => item.status === 'expired').length,
    expiringSoon: filteredItems.filter(item => item.status === 'expiring_soon').length,
    valid: filteredItems.filter(item => item.status === 'valid').length,
  }), [filteredItems]);

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader title="Expiry Tracking" description="Monitor upcoming and past expiry dates for documents and certifications." />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tracked</CardTitle>
            <ListChecks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.total}</div>
            <p className="text-xs text-muted-foreground">items with expiry dates</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <ExpiredIcon className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.expired}</div>
            <p className="text-xs text-muted-foreground">items past expiry</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.expiringSoon}</div>
            <p className="text-xs text-muted-foreground">(within 30 days)</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valid</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.valid}</div>
            <p className="text-xs text-muted-foreground">items currently valid</p>
          </CardContent>
        </Card>
      </div>
      
      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Search items..." 
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Related To</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.length > 0 ? filteredItems.map((item) => (
                <TableRow key={item.id} className={item.status === 'expired' ? 'opacity-70' : item.status === 'expiring_soon' ? 'bg-yellow-500/10' : ''}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.relatedTo}</TableCell>
                  <TableCell>{new Date(item.expiryDate).toLocaleDateString()}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={getLinkForItem(item)}>View Details</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    No items with expiry dates found or matching search.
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
