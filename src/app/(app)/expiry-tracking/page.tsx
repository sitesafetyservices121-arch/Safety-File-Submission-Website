"use client";
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CalendarCheck2, Search } from 'lucide-react';
import type { Employee, SafetyFile, UploadedDocument, UserRole } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Mock data - combine employee and document expiries
interface ExpirableItem {
  id: string;
  name: string;
  type: 'Employee Certification' | 'Safety Document';
  relatedTo: string; // Employee name or Project Name
  relatedToId: string; // Employee ID or Safety File ID
  expiryDate: string;
  status: 'valid' | 'expiring_soon' | 'expired';
}

const mockEmployees: Employee[] = [
  { id: 'emp001', name: 'John Doe', role: 'Site Supervisor', medicalCertificateExpiry: new Date(Date.now() + 1000*60*60*24*25).toISOString(), inductionExpiry: new Date(Date.now() + 1000*60*60*24*80).toISOString(), contractorId: 'C001' },
  { id: 'emp002', name: 'Alice Smith', role: 'Machine Operator', medicalCertificateExpiry: new Date(Date.now() - 1000*60*60*24*5).toISOString(), contractorId: 'C001' },
];

const mockSafetyFilesData: Partial<SafetyFile>[] = [
    { id: 'sf001', projectName: 'Alpha Site Construction', uploadedDocuments: [
        { id: 'ud003', requiredDocumentId: 'rd003', fileName: 'CraneOperatorCert.pdf', status: 'approved', expiryDate: new Date(Date.now() + 1000*60*60*24*15).toISOString(), uploadedAt: new Date().toISOString() } as UploadedDocument,
    ]},
    { id: 'sf002', projectName: 'Beta Tower Maintenance', uploadedDocuments: [
        { id: 'ud004', requiredDocumentId: 'rd004', fileName: 'WorkPermit.pdf', status: 'approved', expiryDate: new Date(Date.now() - 1000*60*60*24*2).toISOString(), uploadedAt: new Date().toISOString() } as UploadedDocument,
    ]},
];


const processExpirableItems = (): ExpirableItem[] => {
  const items: ExpirableItem[] = [];
  const today = new Date();
  const thirtyDaysFromNow = new Date(new Date().setDate(today.getDate() + 30));

  mockEmployees.forEach(emp => {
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

  mockSafetyFilesData.forEach(sf => {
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
    setExpirableItems(processExpirableItems());
  }, []);
  
  const filteredItems = expirableItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.relatedTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: ExpirableItem['status']) => {
    switch (status) {
      case 'expired': return <Badge variant="destructive" className="capitalize">Expired</Badge>;
      case 'expiring_soon': return <Badge variant="secondary" className="bg-yellow-500 text-black capitalize">Expiring Soon</Badge>;
      case 'valid': return <Badge variant="default" className="bg-green-600 text-white capitalize">Valid</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };
  
  const getLinkForItem = (item: ExpirableItem) => {
    if (item.type === 'Employee Certification') return `/employees`; // Could link to specific employee if ID is used in path
    return `/safety-files/${item.relatedToId}`;
  };

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader title="Expiry Tracking" description="Monitor upcoming and past expiry dates for documents and certifications." />
      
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
            {/* Add filter options later if needed */}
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
