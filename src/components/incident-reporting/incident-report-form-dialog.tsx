
"use client";
import React, { useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Info } from "lucide-react";
import { format, parse } from "date-fns";
import { cn } from "@/lib/utils";
import type { IncidentReport, IncidentType, IncidentSeverity, UserRole } from '@/types';
import { incidentTypes, incidentSeverities } from '@/types';

const incidentReportSchema = z.object({
  type: z.custom<IncidentType>((val) => incidentTypes.includes(val as IncidentType), "Invalid incident type."),
  occurrenceDate: z.date({ required_error: "Date of occurrence is required."}),
  occurrenceTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)."),
  location: z.string().min(1, "Location is required."),
  description: z.string().min(10, "Description must be at least 10 characters long."),
  severity: z.custom<IncidentSeverity>((val) => incidentSeverities.includes(val as IncidentSeverity), "Invalid severity level."),
  projectId: z.string().optional(), // For simplicity, make it optional text input for now
  projectName: z.string().optional(),
  auditorRemarks: z.string().optional(),
});

type IncidentReportFormValues = z.infer<typeof incidentReportSchema>;

interface IncidentReportFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  incidentData?: IncidentReport | null;
  onSave: (data: Omit<IncidentReport, 'id' | 'reportedByContractorId' | 'reportedByContractorName' | 'reportedAt' | 'status'> & { id?: string }) => void;
  userRole: UserRole | null;
}

export function IncidentReportFormDialog({ isOpen, onOpenChange, incidentData, onSave, userRole }: IncidentReportFormDialogProps) {
  const form = useForm<IncidentReportFormValues>({
    resolver: zodResolver(incidentReportSchema),
    defaultValues: {
      type: 'Incident',
      occurrenceDate: new Date(),
      occurrenceTime: format(new Date(), "HH:mm"),
      location: "",
      description: "",
      severity: 'Minor',
      projectId: "",
      projectName: "",
      auditorRemarks: "",
    },
  });

  const isAuditorViewing = userRole === 'auditor' && !!incidentData;
  const isContractorEditingNew = userRole === 'contractor' && !incidentData;
  const isContractorEditingExisting = userRole === 'contractor' && !!incidentData && !['Resolved', 'Closed'].includes(incidentData.status);
  
  const isReadOnly = isAuditorViewing || (userRole === 'contractor' && !!incidentData && !isContractorEditingExisting);


  useEffect(() => {
    if (incidentData) {
      form.reset({
        type: incidentData.type,
        // Ensure occurrenceDate is parsed as a Date object if it's a string
        occurrenceDate: typeof incidentData.occurrenceDate === 'string' ? parse(incidentData.occurrenceDate, "yyyy-MM-dd", new Date()) : incidentData.occurrenceDate,
        occurrenceTime: incidentData.occurrenceTime,
        location: incidentData.location,
        description: incidentData.description,
        severity: incidentData.severity,
        projectId: incidentData.projectId || "",
        projectName: incidentData.projectName || "",
        auditorRemarks: incidentData.auditorRemarks || "",
      });
    } else {
      form.reset({
        type: 'Incident',
        occurrenceDate: new Date(),
        occurrenceTime: format(new Date(), "HH:mm"),
        location: "",
        description: "",
        severity: 'Minor',
        projectId: "",
        projectName: "",
        auditorRemarks: "",
      });
    }
  }, [incidentData, form, isOpen]);

  function onSubmit(values: IncidentReportFormValues) {
    const dataToSave = {
      ...values,
      id: incidentData?.id, // Pass ID if editing
      occurrenceDate: format(values.occurrenceDate, "yyyy-MM-dd"), // Format date back to string for saving
    };
    onSave(dataToSave);
  }
  
  const dialogTitle = incidentData ? (isReadOnly && userRole !== 'auditor' ? "View Incident Report" : (userRole==='auditor' || isContractorEditingExisting) ? "Edit Incident Report" : "View Incident Report") : "Report New Incident";
  const dialogDescription = incidentData ? (isReadOnly && userRole !== 'auditor' ? "Details of the reported incident." : (userRole==='auditor' || isContractorEditingExisting) ? "Update the incident details below." : "Details of the reported incident.") : "Fill in the details of the incident, accident, or near miss.";


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>{dialogDescription}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-2">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type of Report</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isReadOnly}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select report type" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {incidentTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="occurrenceDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Occurrence</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                            disabled={isReadOnly}
                          >
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || isReadOnly} initialFocus/>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="occurrenceTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time of Occurrence (HH:MM)</FormLabel>
                    <FormControl><Input type="time" {...field} readOnly={isReadOnly} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl><Input placeholder="e.g., Site B, Warehouse Section" {...field} readOnly={isReadOnly} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Detailed Description</FormLabel>
                  <FormControl><Textarea placeholder="Describe what happened, sequence of events, involved parties, etc." {...field} rows={4} readOnly={isReadOnly}/></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="severity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Severity Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isReadOnly}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select severity" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {incidentSeverities.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="projectName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Name (Optional)</FormLabel>
                  <FormControl><Input placeholder="e.g., Alpha Site Construction" {...field} readOnly={isReadOnly} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Auditor specific fields */}
            {incidentData && (
              <FormField
                control={form.control}
                name="auditorRemarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Auditor Remarks</FormLabel>
                    <FormControl><Textarea placeholder="Add any remarks or investigation notes..." {...field} rows={3} readOnly={userRole !== 'auditor'} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}


            <DialogFooter className="pt-4">
              <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
              {((isContractorEditingNew || isContractorEditingExisting) || (userRole==='auditor' && !!incidentData)) && <Button type="submit">{incidentData ? "Save Changes" : "Submit Report"}</Button>}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
