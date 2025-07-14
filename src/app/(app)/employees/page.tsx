
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Edit3, Trash2, Search, UserPlus } from 'lucide-react';
import type { Employee, UserRole } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import dynamic from 'next/dynamic';

const EmployeeFormDialog = dynamic(() => import('@/components/employees/employee-form-dialog').then(mod => mod.EmployeeFormDialog), { ssr: false });

const mockEmployeesRaw: Employee[] = [
  { id: 'emp001', name: 'John Doe', role: 'Site Supervisor', medicalCertificateExpiry: new Date(Date.now() + 1000*60*60*24*30).toISOString(), inductionExpiry: new Date(Date.now() + 1000*60*60*24*90).toISOString(), contractorId: 'C001' },
  { id: 'emp002', name: 'Alice Smith', role: 'Machine Operator', medicalCertificateExpiry: new Date(Date.now() - 1000*60*60*24*10).toISOString(), inductionExpiry: new Date(Date.now() + 1000*60*60*24*180).toISOString(), contractorId: 'C001' },
  { id: 'emp003', name: 'Robert Brown', role: 'Electrician', inductionExpiry: new Date(Date.now() + 1000*60*60*24*5).toISOString(), contractorId: 'C002' },
];

type ExpiryStatusType = 'valid' | 'expired' | 'expiring_soon' | 'n/a';

interface ProcessedEmployee extends Employee {
  medicalCertificateStatus: ExpiryStatusType;
  medicalCertificateDisplayDate?: string;
  inductionStatus: ExpiryStatusType;
  inductionDisplayDate?: string;
}

const calculateExpiryStatus = (dateString?: string): { status: ExpiryStatusType; displayDate?: string } => {
  if (!dateString) return { status: 'n/a' };
  const date = new Date(dateString);
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);

  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  thirtyDaysFromNow.setHours(0, 0, 0, 0);

  const displayDate = new Date(dateString).toLocaleDateString();

  if (date < today) return { status: 'expired', displayDate };
  if (date < thirtyDaysFromNow) return { status: 'expiring_soon', displayDate };
  return { status: 'valid', displayDate };
};


export default function EmployeesPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [employees, setEmployees] = useState<ProcessedEmployee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);


  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    
    const employeesToProcess = role === 'contractor' 
      ? mockEmployeesRaw.filter(e => e.contractorId === 'C001') // Demo: C001 is logged-in contractor
      : mockEmployeesRaw;

    const processed = employeesToProcess.map(emp => {
      const medCertDetails = calculateExpiryStatus(emp.medicalCertificateExpiry);
      const inductionDetails = calculateExpiryStatus(emp.inductionExpiry);
      return {
        ...emp,
        medicalCertificateStatus: medCertDetails.status,
        medicalCertificateDisplayDate: medCertDetails.displayDate,
        inductionStatus: inductionDetails.status,
        inductionDisplayDate: inductionDetails.displayDate,
      };
    });
    setEmployees(processed);
  }, []);
  
  const filteredEmployees = useMemo(() => employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchTerm.toLowerCase())
  ), [employees, searchTerm]);

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setIsFormOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsFormOpen(true);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    setEmployees(prev => prev.filter(emp => emp.id !== employeeId));
  };
  
  const handleSaveEmployee = (employeeData: Employee) => {
    // Recalculate statuses when saving
    const medCertDetails = calculateExpiryStatus(employeeData.medicalCertificateExpiry);
    const inductionDetails = calculateExpiryStatus(employeeData.inductionExpiry);
    const processedNewData: ProcessedEmployee = {
      ...employeeData,
      medicalCertificateStatus: medCertDetails.status,
      medicalCertificateDisplayDate: medCertDetails.displayDate,
      inductionStatus: inductionDetails.status,
      inductionDisplayDate: inductionDetails.displayDate,
    };

    if(editingEmployee) {
      setEmployees(prev => prev.map(emp => emp.id === processedNewData.id ? processedNewData : emp));
    } else {
      setEmployees(prev => [...prev, {...processedNewData, id: `emp${Date.now()}`}]);
    }
    setIsFormOpen(false);
  };

  const getExpiryBadge = (status: ExpiryStatusType) => {
    switch (status) {
      case 'n/a': return <Badge variant="outline">N/A</Badge>;
      case 'expired': return <Badge variant="destructive">Expired</Badge>;
      case 'expiring_soon': return <Badge variant="secondary" className="bg-yellow-500 text-black">Expires Soon</Badge>;
      case 'valid': return <Badge variant="default" className="bg-green-600 text-white">Valid</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const pageActions = (
    <>
      {userRole === 'contractor' && (
        <Button onClick={handleAddEmployee}>
          <UserPlus className="mr-2 h-4 w-4" /> Add Employee
        </Button>
      )}
    </>
  );

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader title="Manage Employees" description="Add, view, and update employee safety compliance information." actions={pageActions} />
      
      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Search employees..." 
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
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Medical Cert.</TableHead>
                <TableHead>Induction</TableHead>
                {userRole === 'auditor' && <TableHead>Contractor ID</TableHead>}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.length > 0 ? filteredEmployees.map((emp) => (
                <TableRow key={emp.id}>
                  <TableCell className="font-medium">{emp.name}</TableCell>
                  <TableCell>{emp.role}</TableCell>
                  <TableCell>{getExpiryBadge(emp.medicalCertificateStatus)} {emp.medicalCertificateDisplayDate || ''}</TableCell>
                  <TableCell>{getExpiryBadge(emp.inductionStatus)} {emp.inductionDisplayDate || ''}</TableCell>
                  {userRole === 'auditor' && <TableCell>{emp.contractorId}</TableCell>}
                  <TableCell className="text-right">
                    {userRole === 'contractor' && emp.contractorId === 'C001' && ( // Assuming C001 is current contractor
                    <>
                    <Button variant="ghost" size="icon" onClick={() => handleEditEmployee(emp)}>
                      <Edit3 className="h-4 w-4" />
                      <span className="sr-only">Edit</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteEmployee(emp.id)}>
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete</span>
                    </Button>
                    </>
                    )}
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                  <TableCell colSpan={userRole === 'auditor' ? 6 : 5} className="text-center h-24">
                    No employees found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {isFormOpen && (
        <EmployeeFormDialog 
          isOpen={isFormOpen} 
          onOpenChange={setIsFormOpen} 
          employeeData={editingEmployee}
          onSave={handleSaveEmployee}
        />
      )}
    </div>
  );
}
