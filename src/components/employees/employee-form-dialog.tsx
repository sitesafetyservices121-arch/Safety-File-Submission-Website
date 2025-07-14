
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
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Employee } from '@/types';

const employeeSchema = z.object({
  name: z.string().min(1, "Employee name is required."),
  role: z.string().min(1, "Employee role is required."),
  medicalCertificateExpiry: z.date().optional(),
  inductionExpiry: z.date().optional(),
  // contractorId will be set implicitly for contractor users
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

interface EmployeeFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  employeeData?: Employee | null;
  onSave: (data: Employee) => void;
}

export function EmployeeFormDialog({ isOpen, onOpenChange, employeeData, onSave }: EmployeeFormDialogProps) {
  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      name: "",
      role: "",
      medicalCertificateExpiry: undefined,
      inductionExpiry: undefined,
    },
  });

  useEffect(() => {
    if (employeeData) {
      form.reset({
        name: employeeData.name,
        role: employeeData.role,
        medicalCertificateExpiry: employeeData.medicalCertificateExpiry ? new Date(employeeData.medicalCertificateExpiry) : undefined,
        inductionExpiry: employeeData.inductionExpiry ? new Date(employeeData.inductionExpiry) : undefined,
      });
    } else {
      form.reset({
        name: "",
        role: "",
        medicalCertificateExpiry: undefined,
        inductionExpiry: undefined,
      });
    }
  }, [employeeData, form, isOpen]);

  function onSubmit(values: EmployeeFormValues) {
    const dataToSave: Employee = {
      ...values,
      id: employeeData?.id || `emp-${Date.now()}`, // Generate new ID or use existing
      contractorId: employeeData?.contractorId || "C001", // Mock: get from logged-in user context
      medicalCertificateExpiry: values.medicalCertificateExpiry?.toISOString(),
      inductionExpiry: values.inductionExpiry?.toISOString(),
    };
    onSave(dataToSave);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{employeeData ? "Edit Employee" : "Add New Employee"}</DialogTitle>
          <DialogDescription>
            {employeeData ? "Update the employee's details below." : "Enter the details for the new employee."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Johnathan Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role/Position</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Site Engineer" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="medicalCertificateExpiry"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Medical Certificate Expiry</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() -1))} // disable past dates
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="inductionExpiry"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Site Induction Expiry</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() -1))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">{employeeData ? "Save Changes" : "Add Employee"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
