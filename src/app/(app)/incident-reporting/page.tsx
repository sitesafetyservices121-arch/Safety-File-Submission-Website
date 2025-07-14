
"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Eye, Edit3, Search, AlertTriangle as PageIcon } from 'lucide-react';
import type { IncidentReport, UserRole, IncidentType, IncidentSeverity, IncidentStatus } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import dynamic from 'next/dynamic';
import { format } from 'date-fns';

const IncidentReportFormDialog = dynamic(() => import('@/components/incident-reporting/incident-report-form-dialog').then(mod => mod.IncidentReportFormDialog), { ssr: false });

const mockIncidentReports: IncidentReport[] = [
  { id: 'inc001', type: 'Near Miss', occurrenceDate: new Date(Date.now() - 1000*60*60*24*2).toISOString(), occurrenceTime: '10:30', location: 'Site A, Sector 5', description: 'Scaffolding almost collapsed, worker moved away just in time.', severity: 'Moderate', reportedByContractorId: 'C001', reportedByContractorName: 'BuildWell Ltd.', reportedAt: new Date(Date.now() - 1000*60*60*24*2 + 1000*60*30).toISOString(), status: 'Reported', projectId: 'P001', projectName: 'Alpha Site Construction' },
  { id: 'inc002', type: 'Accident', occurrenceDate: new Date(Date.now() - 1000*60*60*24*5).toISOString(), occurrenceTime: '14:15', location: 'Workshop B', description: 'Minor cut to hand while using power tool. First aid administered.', severity: 'Minor', reportedByContractorId: 'C002', reportedByContractorName: 'SafeFix Solutions', reportedAt: new Date(Date.now() - 1000*60*60*24*5 + 1000*60*60).toISOString(), status: 'Under Investigation', projectId: 'P002', projectName: 'Beta Tower Maintenance' },
  { id: 'inc003', type: 'Incident', occurrenceDate: new Date(Date.now() - 1000*60*60*24*1).toISOString(), occurrenceTime: '09:00', location: 'Perimeter Fence, North Gate', description: 'Unauthorized personnel attempted site entry. Security intervened.', severity: 'Moderate', reportedByContractorId: 'C001', reportedByContractorName: 'BuildWell Ltd.', reportedAt: new Date(Date.now() - 1000*60*60*24*1 + 1000*60*15).toISOString(), status: 'Resolved', auditorRemarks: 'Security protocols reviewed and updated.', projectId: 'P003', projectName: 'Gamma Pipeline Inspection'},
];


export default function IncidentReportingPage() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<IncidentReport | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    setUserRole(role);
    if (role === 'contractor') {
      // For demo, assume C001 is the logged-in contractor
      setIncidents(mockIncidentReports.filter(inc => inc.reportedByContractorId === 'C001'));
    } else { // Auditors and admins see all
      setIncidents(mockIncidentReports);
    }
  }, []);
  
  const filteredIncidents = useMemo(() => incidents.filter(inc => 
    inc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inc.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (inc.projectName && inc.projectName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    inc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inc.severity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (userRole !== 'contractor' && inc.reportedByContractorName.toLowerCase().includes(searchTerm.toLowerCase()))
  ), [incidents, searchTerm, userRole]);

  const handleAddIncident = () => {
    setEditingIncident(null);
    setIsFormOpen(true);
  };

  const handleEditIncident = (incident: IncidentReport) => {
    // Only contractors can edit their own reports, and only if not yet 'Resolved' or 'Closed'
    if (userRole === 'contractor' && incident.reportedByContractorId === 'C001' && !['Resolved', 'Closed'].includes(incident.status)) {
      setEditingIncident(incident);
      setIsFormOpen(true);
    } else if (userRole === 'auditor') { // Auditors might edit/add remarks in a different flow or view
      setEditingIncident(incident); // For now, let auditor open to view, disable fields in form
      setIsFormOpen(true);
    }
  };
  
  const handleSaveIncident = (incidentData: Omit<IncidentReport, 'id' | 'reportedByContractorId' | 'reportedByContractorName' | 'reportedAt' | 'status'> & { id?: string }) => {
    const loggedInContractorId = 'C001'; // Mock
    const loggedInContractorName = 'BuildWell Ltd.'; // Mock

    if(editingIncident && incidentData.id) {
      setIncidents(prev => prev.map(inc => 
        inc.id === incidentData.id ? { ...inc, ...incidentData, occurrenceDate: incidentData.occurrenceDate, auditorRemarks: userRole === 'auditor' ? incidentData.auditorRemarks : inc.auditorRemarks } : inc
      ));
    } else {
      const newIncident: IncidentReport = {
        ...(incidentData as Omit<IncidentReport, 'id' | 'reportedByContractorId' | 'reportedByContractorName' | 'reportedAt' | 'status' | 'occurrenceDate'> & {occurrenceDate: string}),
        id: `inc${Date.now()}`,
        reportedByContractorId: loggedInContractorId,
        reportedByContractorName: loggedInContractorName,
        reportedAt: new Date().toISOString(),
        status: 'Reported', // Initial status
      };
      setIncidents(prev => [newIncident, ...prev]);
    }
    setIsFormOpen(false);
  };

  const getSeverityBadgeVariant = (severity: IncidentSeverity) => {
    switch (severity) {
      case 'Critical': return 'destructive';
      case 'Major': return 'destructive'; // Or a different shade if available
      case 'Moderate': return 'secondary'; // Often yellow/orange
      case 'Minor': return 'default'; // Often primary/blue/green
      default: return 'outline';
    }
  };
  
  const getStatusBadgeVariant = (status: IncidentStatus) => {
    switch (status) {
      case 'Reported': return 'secondary';
      case 'Under Investigation': return 'default'; // Primary
      case 'Action Required': return 'destructive';
      case 'Resolved': return 'default'; // Using success/green like color for default in dark theme
      case 'Closed': return 'outline';
      default: return 'outline';
    }
  };


  const pageActions = (
    <>
      {userRole === 'contractor' && (
        <Button onClick={handleAddIncident}>
          <PlusCircle className="mr-2 h-4 w-4" /> Report New Incident
        </Button>
      )}
    </>
  );

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader title="Incident Reporting" description="Report and track safety incidents, accidents, and near misses." actions={pageActions} />
      
      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Search reports..." 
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
                <TableHead>Type</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                {userRole !== 'contractor' && <TableHead>Reported By</TableHead>}
                <TableHead>Project</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredIncidents.length > 0 ? filteredIncidents.map((inc) => (
                <TableRow key={inc.id}>
                  <TableCell><Badge variant={inc.type === 'Accident' ? 'destructive' : 'secondary'}>{inc.type}</Badge></TableCell>
                  <TableCell>{format(new Date(inc.occurrenceDate), "PP")} {inc.occurrenceTime}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{inc.location}</TableCell>
                  <TableCell><Badge variant={getSeverityBadgeVariant(inc.severity)}>{inc.severity}</Badge></TableCell>
                  <TableCell><Badge variant={getStatusBadgeVariant(inc.status)} className="capitalize">{inc.status.replace(/_/g, ' ').toLowerCase()}</Badge></TableCell>
                  {userRole !== 'contractor' && <TableCell>{inc.reportedByContractorName}</TableCell>}
                  <TableCell>{inc.projectName || 'N/A'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEditIncident(inc)} title={userRole === 'contractor' && !['Resolved', 'Closed'].includes(inc.status) ? "Edit Report" : "View Details"}>
                      {userRole === 'contractor' && !['Resolved', 'Closed'].includes(inc.status) ? <Edit3 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                       <span className="sr-only">{userRole === 'contractor' && !['Resolved', 'Closed'].includes(inc.status) ? "Edit Report" : "View Details"}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                  <TableCell colSpan={userRole !== 'contractor' ? 8 : 7} className="text-center h-24">
                    No incident reports found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {isFormOpen && (
        <IncidentReportFormDialog 
          isOpen={isFormOpen} 
          onOpenChange={setIsFormOpen} 
          incidentData={editingIncident}
          onSave={handleSaveIncident}
          userRole={userRole}
        />
      )}
    </div>
  );
}
