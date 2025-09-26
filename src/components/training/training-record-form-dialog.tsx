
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import type { TrainingRecord, Employee, UserRole } from '@/types';

const trainingRecordSchema = z.object({
  employeeId: z.string().min(1, "Employee selection is required."),
  courseName: z.string().min(1, "Course name is required."),
  completionDate: z.date().optional(),
  expiryDate: z.date().optional(),
  awardedBy: z.string().optional(),
  // certificateUrl: z.string().url().optional(), // Future: for file uploads
}).refine(data => {
    if (data.expiryDate && !data.completionDate) {
        return false; // Expiry date cannot exist without completion date
    }
    if (data.expiryDate && data.completionDate && data.expiryDate < data.completionDate) {
        return false; // Expiry date cannot be before completion date
    }
    return true;
}, {
    message: "Expiry date must be after completion date. Completion date is required if expiry is set.",
    path: ["expiryDate"], // Path to highlight on error
});


type TrainingRecordFormValues = z.infer<typeof trainingRecordSchema>;

interface TrainingRecordFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  recordData?: TrainingRecord | null;
  onSave: (data: Omit<TrainingRecord, 'status' | 'employeeName'> & {id?: string, employeeId: string}) => void;
  userRole: UserRole | null;
  userContractorId: string | null; // For scoping employee list
  employees: Employee[]; // List of employees to select from
}

export function TrainingRecordFormDialog({ 
    isOpen, 
    onOpenChange, 
    recordData, 
    onSave, 
    userRole, 
    userContractorId,
    employees
}: TrainingRecordFormDialogProps) {
  const form = useForm<TrainingRecordFormValues>({
    resolver: zodResolver(trainingRecordSchema),
    defaultValues: {
      employeeId: "",
      courseName: "",
      completionDate: undefined,
      expiryDate: undefined,
      awardedBy: "",
    },
  });

  useEffect(() => {
    if (recordData) {
      form.reset({
        employeeId: recordData.employeeId,
        courseName: recordData.courseName,
        completionDate: recordData.completionDate ? parseISO(recordData.completionDate) : undefined,
        expiryDate: recordData.expiryDate ? parseISO(recordData.expiryDate) : undefined,
        awardedBy: recordData.awardedBy || "",
      });
    } else {
      form.reset({
        employeeId: "",
        courseName: "",
        completionDate: undefined,
        expiryDate: undefined,
        awardedBy: "",
      });
    }
  }, [recordData, form, isOpen]);

  function onSubmit(values: TrainingRecordFormValues) {
    if (!userContractorId) {
      // Handle the case where contractorId is null, maybe show an error
      console.error("No contractor ID available to save the record.");
      return;
    }
    const dataToSave: Omit<TrainingRecord, 'status' | 'employeeName'> & {id?: string, employeeId: string} = {
      id: recordData?.id,
      ...values,
      completionDate: values.completionDate?.toISOString(),
      expiryDate: values.expiryDate?.toISOString(),
      contractorId: userContractorId,
    };
    onSave(dataToSave);
  }
  
  const isReadOnly = userRole === 'auditor'; // Auditors can only view

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{recordData ? (isReadOnly ? "View Training Record" : "Edit Training Record") : "Add New Training Record"}</DialogTitle>
          <DialogDescription>
            {recordData ? (isReadOnly ? "Details of the employee's training." : "Update the training details below.") : "Enter the details for the new training record."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
            <FormField
              control={form.control}
              name="employeeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isReadOnly || !!recordData}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select an employee" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {employees.map(emp => <SelectItem key={emp.id} value={emp.id}>{emp.name} ({emp.role})</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="courseName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Advanced Rigging Techniques" {...field} readOnly={isReadOnly} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="awardedBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Awarded By (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Construction Training Institute" {...field} readOnly={isReadOnly} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="completionDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Completion Date (Optional)</FormLabel>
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
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || isReadOnly} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Expiry Date (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                            disabled={isReadOnly || !form.watch('completionDate')}
                          >
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => (form.watch('completionDate') ? date < form.watch('completionDate')! : date < new Date()) || isReadOnly}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             {/* Future: Certificate Upload 
             <FormField
              control={form.control}
              name="certificateUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Certificate (Optional)</FormLabel>
                  <FormControl><Input type="file" accept=".pdf,.jpg,.png" readOnly={isReadOnly} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}
            <DialogFooter className="pt-4">
              <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
              {!isReadOnly && <Button type="submit">{recordData ? "Save Changes" : "Add Record"}</Button>}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
