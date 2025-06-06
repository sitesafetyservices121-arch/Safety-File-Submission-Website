
"use client";
import React, { useEffect, useState }_ from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Edit3, Trash2, Search, UserPlus } from 'lucide-react';
import type { Employee, UserRole } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import { EmployeeFormDialog } from '@/components/employees/employee-form-dialog';

const mockEmployees: Employee[] = [
  { id: 'emp001', name: 'John Doe', role: 'Site Supervisor', medicalCertificateExpiry: new Date(Date.now() + 1000*60*60*24*30).toISOString(), inductionExpiry: new Date(Date.now() + 1000*60*60*24*90).toISOString(), contractorId: 'C001' },
  { id: 'emp002', name: 'Alice Smith', role: 'Machine Operator', medicalCertificateExpiry: new Date(Date.now() - 1000*60*60*24*10).toISOString(), inductionExpiry: new Date(Date.now() + 1000*60*60*24*180).toISOString(), contractorId: 'C001' },
  { id: 'emp003', name: 'Robert Brown', role: 'Electrician', inductionExpiry: new Date(Date.now() + 1000*60*60*24*5).toISOString(), contractorId: 'C002' },
];


export default function EmployeesPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);


  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    // Filter employees by contractor if user is a contractor
    // For demo, assume C001 is the logged-in contractor
    if (role === 'contractor') {
      setEmployees(mockEmployees.filter(e => e.contractorId === 'C001'));
    } else {
      setEmployees(mockEmployees); // Auditors see all for now
    }
  }, []);
  
  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setIsFormOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsFormOpen(true);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    // TODO: Implement actual delete
    setEmployees(prev => prev.filter(emp => emp.id !== employeeId));
    // console.log("Delete employee:", employeeId); // Removed for deployment
  };
  
  const handleSaveEmployee = (employeeData: Employee) => {
    if(editingEmployee) {
      setEmployees(prev => prev.map(emp => emp.id === employeeData.id ? employeeData : emp));
    } else {
      setEmployees(prev => [...prev, {...employeeData, id: `emp${Date.now()}`}]);
    }
    setIsFormOpen(false);
  };

  const getExpiryBadge = (dateString?: string) => {
    if (!dateString) return <Badge variant="outline">N/A</Badge>;
    const date = new Date(dateString);
    const today = new Date();
    const thirtyDaysFromNow = new Date(new Date().setDate(today.getDate() + 30)); // Corrected: create new date object
    today.setHours(0,0,0,0); // Normalize today
    date.setHours(0,0,0,0); // Normalize date
    thirtyDaysFromNow.setHours(0,0,0,0); // Normalize thirtyDaysFromNow


    if (date < today) return <Badge variant="destructive">Expired</Badge>;
    if (date < thirtyDaysFromNow) return <Badge variant="secondary" className="bg-yellow-500 text-black">Expires Soon</Badge>;
    return <Badge variant="default" className="bg-green-600 text-white">Valid</Badge>;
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
                  <TableCell>{getExpiryBadge(emp.medicalCertificateExpiry)} {emp.medicalCertificateExpiry ? new Date(emp.medicalCertificateExpiry).toLocaleDateString() : ''}</TableCell>
                  <TableCell>{getExpiryBadge(emp.inductionExpiry)} {emp.inductionExpiry ? new Date(emp.inductionExpiry).toLocaleDateString() : ''}</TableCell>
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
      <EmployeeFormDialog 
        isOpen={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        employeeData={editingEmployee}
        onSave={handleSaveEmployee}
      />
    </div>
  );
}
