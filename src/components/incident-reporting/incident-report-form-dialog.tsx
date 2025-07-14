
"use client";
import React, { useEffect, useState } from 'react';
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
import { CalendarIcon, Info, Sparkles, RefreshCw } from "lucide-react";
import { format, parse } from "date-fns";
import { cn } from "@/lib/utils";
import type { IncidentReport, IncidentType, IncidentSeverity, UserRole, AnalyzeIncidentTextFlowOutput } from '@/types';
import { incidentTypes, incidentSeverities } from '@/types';
import { analyzeIncidentText } from '@/ai/flows/analyze-incident-text-flow';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const incidentReportSchema = z.object({
  type: z.custom<IncidentType>((val) => incidentTypes.includes(val as IncidentType), "Invalid incident type."),
  occurrenceDate: z.date({ required_error: "Date of occurrence is required."}),
  occurrenceTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)."),
  location: z.string().min(1, "Location is required."),
  description: z.string().min(10, "Description must be at least 10 characters long."),
  severity: z.custom<IncidentSeverity>((val) => incidentSeverities.includes(val as IncidentSeverity), "Invalid severity level."),
  projectId: z.string().optional(), 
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
  const { toast } = useToast();
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AnalyzeIncidentTextFlowOutput | null>(null);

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
    if (isOpen) { // Reset AI analysis when dialog opens
      setAiAnalysis(null);
    }
    if (incidentData) {
      form.reset({
        type: incidentData.type,
        occurrenceDate: typeof incidentData.occurrenceDate === 'string' ? parse(incidentData.occurrenceDate, "yyyy-MM-dd'T'HH:mm:ss.SSSX", new Date()) : new Date(incidentData.occurrenceDate),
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
      id: incidentData?.id,
      occurrenceDate: values.occurrenceDate.toISOString(), // Save as ISO string
    };
    onSave(dataToSave);
  }
  
  const dialogTitle = incidentData ? (isReadOnly && userRole !== 'auditor' ? "View Incident Report" : (userRole==='auditor' || isContractorEditingExisting) ? "Edit Incident Report" : "View Incident Report") : "Report New Incident";
  const dialogDescriptionText = incidentData ? (isReadOnly && userRole !== 'auditor' ? "Details of the reported incident." : (userRole==='auditor' || isContractorEditingExisting) ? "Update the incident details below." : "Details of the reported incident.") : "Fill in the details of the incident, accident, or near miss.";

  const handleAiAnalysis = async () => {
    const description = form.getValues("description");
    if (!description || description.length < 10) {
      toast({ title: "Description too short", description: "Please provide more details for AI analysis.", variant: "default" });
      return;
    }
    setIsAiAnalyzing(true);
    setAiAnalysis(null);
    try {
      const result = await analyzeIncidentText({ incidentText: description });
      setAiAnalysis(result);
      form.setValue("type", result.suggestedType, { shouldValidate: true });
      form.setValue("severity", result.suggestedSeverity, { shouldValidate: true });
      toast({ title: "AI Analysis Complete", description: "Suggested type and severity updated." });
    } catch (error: any) {
      console.error("AI Incident Analysis Error:", error);
      toast({ title: "AI Analysis Failed", description: error.message || "Could not analyze incident text.", variant: "destructive" });
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const descriptionValue = form.watch("description");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { onOpenChange(open); if (!open) setAiAnalysis(null); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>{dialogDescriptionText}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-2">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type of Report</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isReadOnly}>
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
                            {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value ? new Date(field.value) : undefined} onSelect={field.onChange} disabled={(date) => date > new Date() || isReadOnly} initialFocus/>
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
                    <FormLabel>Time (HH:MM)</FormLabel>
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

            {!isReadOnly && userRole === 'contractor' && (
              <div className="space-y-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleAiAnalysis} 
                  disabled={isAiAnalyzing || !descriptionValue || descriptionValue.length < 10}
                  className="w-full"
                >
                  {isAiAnalyzing ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  {isAiAnalyzing ? 'Analyzing Incident...' : 'Analyze with AI & Suggest Classification'}
                </Button>
                {aiAnalysis && (
                  <Alert variant="default" className="bg-primary/5 border-primary/20 animate-in fade-in-50 duration-300">
                    <Sparkles className="h-4 w-4 !text-primary" />
                    <AlertTitle className="font-semibold text-primary">AI Suggestion</AlertTitle>
                    <AlertDescription className="text-sm">
                      {aiAnalysis.justification}
                      <br />
                      <span className="text-muted-foreground">Type: <strong className="text-foreground">{aiAnalysis.suggestedType}</strong>, Severity: <strong className="text-foreground">{aiAnalysis.suggestedSeverity}</strong>. Form updated.</span>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            <FormField
              control={form.control}
              name="severity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Severity Level</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isReadOnly}>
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
            
            {incidentData && userRole === 'auditor' && (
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
              {((isContractorEditingNew || isContractorEditingExisting) || (userRole==='auditor' && !!incidentData)) && !isReadOnly && 
                <Button type="submit">{incidentData ? "Save Changes" : "Submit Report"}</Button>
              }
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
