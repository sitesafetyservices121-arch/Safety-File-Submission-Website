
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Edit3, Search, BookMarked, Eye, Trash2 } from 'lucide-react';
import type { TrainingRecord, TrainingStatus, UserRole, Employee } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import dynamic from 'next/dynamic';
import { format, parseISO } from 'date-fns';

const TrainingRecordFormDialog = dynamic(() => import('@/components/training/training-record-form-dialog').then(mod => mod.TrainingRecordFormDialog), { ssr: false });

// Simplified mock employees for selection in form dialog
// In a real app, this might be fetched or passed differently
const mockEmployeesForSelection: Employee[] = [
  { id: 'emp001', name: 'John Doe', role: 'Site Supervisor', contractorId: 'C001' },
  { id: 'emp002', name: 'Alice Smith', role: 'Machine Operator', contractorId: 'C001' },
  { id: 'emp003', name: 'Robert Brown', role: 'Electrician', contractorId: 'C002' },
  { id: 'emp004', name: 'Emily White', role: 'Safety Officer', contractorId: 'C001' },
  { id: 'emp005', name: 'David Green', role: 'Welder', contractorId: 'C002' },
];


const initialMockTrainingRecords: Omit<TrainingRecord, 'status'>[] = [
  { id: 'tr001', employeeId: 'emp001', employeeName: 'John Doe', courseName: 'Basic First Aid', completionDate: new Date(Date.now() - 1000*60*60*24*180).toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*185).toISOString(), awardedBy: 'Red Cross', contractorId: 'C001' },
  { id: 'tr002', employeeId: 'emp002', employeeName: 'Alice Smith', courseName: 'Forklift Operation', completionDate: new Date(Date.now() - 1000*60*60*24*90).toISOString(), expiryDate: new Date(Date.now() - 1000*60*60*24*5).toISOString(), awardedBy: 'Safety Training Inc.', contractorId: 'C001' },
  { id: 'tr003', employeeId: 'emp001', employeeName: 'John Doe', courseName: 'Working at Heights', completionDate: new Date(Date.now() - 1000*60*60*24*30).toISOString(), awardedBy: 'Apex Safety Solutions', contractorId: 'C001' },
  { id: 'tr004', employeeId: 'emp003', employeeName: 'Robert Brown', courseName: 'Electrical Safety Advanced', completionDate: undefined, awardedBy: 'National Electric Board', contractorId: 'C002' },
  { id: 'tr005', employeeId: 'emp004', employeeName: 'Emily White', courseName: 'OHS Act Fundamentals', completionDate: new Date(Date.now() - 1000*60*60*24*300).toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*65).toISOString(), awardedBy: 'Compliance Institute', contractorId: 'C001' },
  { id: 'tr006', employeeId: 'emp002', employeeName: 'Alice Smith', courseName: 'Site Specific Induction', completionDate: new Date(Date.now() - 1000*60*60*24*5).toISOString(), expiryDate: new Date(Date.now() + 1000*60*60*24*25).toISOString(), contractorId: 'C001' }, // Expiring soon
];

const calculateTrainingStatus = (record: Omit<TrainingRecord, 'status'>): TrainingStatus => {
  if (!record.completionDate) return 'Pending';
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (record.expiryDate) {
    const expiry = parseISO(record.expiryDate);
    expiry.setHours(0,0,0,0);
    if (expiry < today) return 'Expired';
    
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    thirtyDaysFromNow.setHours(0,0,0,0);
    if (expiry < thirtyDaysFromNow) return 'Expiring Soon';
  }
  // If completion date is in the future, it's upcoming (though not typical for 'completion')
  // For simplicity, if completed and not expired/expiring soon, it's 'Completed'
  return 'Completed';
};


export default function TrainingRecordsPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userContractorId, setUserContractorId] = useState<string | null>(null);
  const [trainingRecords, setTrainingRecords] = useState<TrainingRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TrainingRecord | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    const contractorId = role === 'contractor' ? 'C001' : null; // Mock: C001 is logged-in contractor
    setUserRole(role);
    setUserContractorId(contractorId);

    const processedRecords = initialMockTrainingRecords.map(rec => ({
      ...rec,
      status: calculateTrainingStatus(rec),
    }));
    
    if (role === 'contractor' && contractorId) {
      setTrainingRecords(processedRecords.filter(r => r.contractorId === contractorId));
    } else { // Auditors see all for now
      setTrainingRecords(processedRecords);
    }
  }, []);
  
  const filteredRecords = useMemo(() => {
    return trainingRecords.filter(rec => 
      rec.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (rec.awardedBy && rec.awardedBy.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [trainingRecords, searchTerm]);

  const handleAddRecord = () => {
    setEditingRecord(null);
    setIsFormOpen(true);
  };

  const handleEditRecord = (record: TrainingRecord) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  const handleDeleteRecord = (recordId: string) => {
    setTrainingRecords(prev => prev.filter(rec => rec.id !== recordId));
  };
  
  const handleSaveRecord = (recordData: Omit<TrainingRecord, 'status' | 'employeeName'> & {id?: string, employeeId: string} ) => {
    const employee = mockEmployeesForSelection.find(emp => emp.id === recordData.employeeId);
    if (!employee) return; // Should not happen if form validation is correct

    const fullRecordData: Omit<TrainingRecord, 'status'> = {
      ...recordData,
      id: recordData.id || `tr${Date.now()}`,
      employeeName: employee.name,
      contractorId: userContractorId || employee.contractorId, // Assign to current user's contractor or employee's
    };
    
    const status = calculateTrainingStatus(fullRecordData);
    const recordToSave: TrainingRecord = { ...fullRecordData, status };

    if(editingRecord) {
      setTrainingRecords(prev => prev.map(rec => rec.id === recordToSave.id ? recordToSave : rec));
    } else {
      setTrainingRecords(prev => [recordToSave, ...prev]);
    }
    setIsFormOpen(false);
  };

  const getStatusBadgeVariant = (status: TrainingStatus) => {
    switch (status) {
      case 'Completed': return 'default'; // Green-like
      case 'Pending': return 'outline';
      case 'Expired': return 'destructive';
      case 'Expiring Soon': return 'secondary'; // Yellow-like
      case 'Upcoming': return 'secondary';
      default: return 'outline';
    }
  };

  const pageActions = (
    <>
      {(userRole === 'contractor' || userRole === 'admin') && (
        <Button onClick={handleAddRecord}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Training Record
        </Button>
      )}
    </>
  );
  
  const canModify = (recordContractorId: string) => {
    if (userRole === 'auditor') return false; // Auditors view only for now
    if (userRole === 'admin') return true;
    return userRole === 'contractor' && userContractorId === recordContractorId;
  };

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader title="Employee Training Records" description="Track and manage employee training and certifications." actions={pageActions} />
      
      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Search records..." 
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
                <TableHead>Employee</TableHead>
                <TableHead>Course Name</TableHead>
                <TableHead>Awarded By</TableHead>
                <TableHead>Completed</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Status</TableHead>
                {userRole !== 'auditor' && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length > 0 ? filteredRecords.map((rec) => (
                <TableRow key={rec.id}>
                  <TableCell className="font-medium">{rec.employeeName}</TableCell>
                  <TableCell>{rec.courseName}</TableCell>
                  <TableCell>{rec.awardedBy || 'N/A'}</TableCell>
                  <TableCell>{rec.completionDate ? format(parseISO(rec.completionDate), 'PP') : 'N/A'}</TableCell>
                  <TableCell>{rec.expiryDate ? format(parseISO(rec.expiryDate), 'PP') : 'N/A'}</TableCell>
                  <TableCell><Badge variant={getStatusBadgeVariant(rec.status)} className="capitalize">{rec.status}</Badge></TableCell>
                  {userRole !== 'auditor' && (
                    <TableCell className="text-right">
                      {canModify(rec.contractorId) ? (
                        <>
                          <Button variant="ghost" size="icon" onClick={() => handleEditRecord(rec)} title="Edit Record">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => rec.id && handleDeleteRecord(rec.id)} title="Delete Record">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button variant="ghost" size="icon" onClick={() => handleEditRecord(rec)} title="View Details" disabled>
                           <Eye className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              )) : (
                 <TableRow>
                  <TableCell colSpan={userRole !== 'auditor' ? 7 : 6} className="text-center h-24">
                    No training records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {isFormOpen && (
        <TrainingRecordFormDialog 
          isOpen={isFormOpen} 
          onOpenChange={setIsFormOpen} 
          recordData={editingRecord}
          onSave={handleSaveRecord}
          userRole={userRole}
          userContractorId={userContractorId}
          employees={mockEmployeesForSelection.filter(emp => userRole !== 'contractor' || emp.contractorId === userContractorId)}
        />
      )}
    </div>
  );
}

    
