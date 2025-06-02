
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription as ShadcnCardDescription } from "@/components/ui/card";
import { PlusCircle, Save, Trash2, XCircle, BookCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import React from "react"; // Added React for useState and useEffect if needed later

const requiredDocumentSchema = z.object({
  name: z.string().min(1, "Document name is required."),
  description: z.string().optional(),
});

const safetyFileSchema = z.object({
  projectName: z.string().min(1, "Project name is required."),
  projectDescription: z.string().optional(),
  contractorEmail: z.string().email("Invalid contractor email."),
  requiredDocuments: z.array(requiredDocumentSchema).min(1, "At least one required document must be added."),
});

type SafetyFileFormValues = z.infer<typeof safetyFileSchema>;

const standardSafetyDocuments = [
  { name: 'Site Safety Plan', description: 'Comprehensive plan covering all safety aspects of the site.' },
  { name: 'Risk Assessment Matrix', description: 'Matrix identifying potential hazards and risk mitigation strategies.' },
  { name: 'Emergency Response Plan', description: 'Procedures for handling emergencies, including evacuation and contacts.' },
  { name: 'Toolbox Talk Records', description: 'Records of regular safety briefings and discussions.' },
  { name: 'Incident Investigation Reports', description: 'Forms and procedures for reporting and investigating incidents.' },
  { name: 'Employee Induction Records', description: 'Proof of induction for all site personnel.' },
  { name: 'Medical Certificates', description: 'Valid medicals for relevant staff (if applicable).' },
  { name: 'Equipment Inspection Log', description: 'Log for all major equipment inspections.' },
  { name: 'Safe Work Method Statement (SWMS)', description: 'Step-by-step guide for performing high-risk tasks safely.' },
  { name: 'Permit to Work System', description: 'Procedures for issuing and managing work permits (e.g., hot work, confined space).' }
];

export function SafetyFileCreationForm() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<SafetyFileFormValues>({
    resolver: zodResolver(safetyFileSchema),
    defaultValues: {
      projectName: "",
      projectDescription: "",
      contractorEmail: "",
      requiredDocuments: [], // Start with an empty array
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "requiredDocuments",
  });

  const currentRequiredDocNames = fields.map(field => field.name);

  const addStandardDocument = (doc: { name: string, description?: string }) => {
    if (!currentRequiredDocNames.includes(doc.name)) {
      append({ name: doc.name, description: doc.description || "" });
    }
  };

  function onSubmit(values: SafetyFileFormValues) {
    console.log("Safety File Created:", values);
    toast({
      title: "Safety File Created",
      description: `Safety file for project "${values.projectName}" has been successfully created.`,
      variant: "default",
    });
    router.push("/safety-files");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Project & Contractor Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="projectName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Alpha Site Construction Phase 1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="projectDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Brief overview of the project scope and location." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contractorEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contractor Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="contractor@example.com" {...field} />
                  </FormControl>
                  <FormDescription>
                    The primary contact email for the contractor responsible for this safety file.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Standard Safety Documents</CardTitle>
            <ShadcnCardDescription>
              Select from common safety documents to add them to the required list.
            </ShadcnCardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {standardSafetyDocuments.map((stdDoc, index) => (
              <div key={`std-${index}`} className="flex items-center justify-between p-3 border rounded-md bg-card-foreground/5">
                <div>
                  <p className="font-medium">{stdDoc.name}</p>
                  {stdDoc.description && <p className="text-xs text-muted-foreground">{stdDoc.description}</p>}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addStandardDocument(stdDoc)}
                  disabled={currentRequiredDocNames.includes(stdDoc.name)}
                >
                  <BookCheck className="mr-2 h-4 w-4" /> {currentRequiredDocNames.includes(stdDoc.name) ? 'Added' : 'Add to File'}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>


        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Required Documents for this Safety File</CardTitle>
             <ShadcnCardDescription>
              Review documents added from the standard list or add custom ones below.
            </ShadcnCardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {fields.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No documents added yet. Select from standard documents above or add a custom one.
              </p>
            )}
            {fields.map((field, index) => (
              <div key={field.id} className="p-4 border rounded-md space-y-4 relative bg-card-foreground/5">
                 <FormField
                  control={form.control}
                  name={`requiredDocuments.${index}.name`}
                  render={({ field: formField }) => (
                    <FormItem>
                      <FormLabel>Document Name #{index + 1}</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Site Safety Plan, Risk Assessment" {...formField} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`requiredDocuments.${index}.description`}
                  render={({ field: formField }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Specific requirements or details for this document." {...formField} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 text-destructive hover:bg-destructive/10"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Remove document</span>
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ name: "", description: "" })}
              className="mt-2"
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Add Custom Document
            </Button>
            <FormField
              control={form.control}
              name="requiredDocuments" // This is for array-level errors
              render={({ fieldState }) => (
                <FormMessage>{fieldState.error?.message}</FormMessage>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            <XCircle className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button type="submit">
            <Save className="mr-2 h-4 w-4" /> Create Safety File
          </Button>
        </div>
      </form>
    </Form>
  );
}
