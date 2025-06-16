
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Save, Trash2, XCircle, FileStack } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import React from "react";
import { AUDITOR_PREDEFINED_DOCUMENTS } from '@/config/standard-documents';
import { SAFETY_FILE_TEMPLATES, SafetyFileTemplate } from '@/config/safety-file-templates';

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

export function SafetyFileCreationForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [documentToAddFromDropdown, setDocumentToAddFromDropdown] = React.useState<string>("");
  const [selectedTemplateName, setSelectedTemplateName] = React.useState<string>("");


  const form = useForm<SafetyFileFormValues>({
    resolver: zodResolver(safetyFileSchema),
    defaultValues: {
      projectName: "",
      projectDescription: "",
      contractorEmail: "",
      requiredDocuments: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "requiredDocuments",
  });

  const currentRequiredDocNames = fields.map(field => field.name);

  const handleAddSelectedDocument = () => {
    if (documentToAddFromDropdown && !currentRequiredDocNames.includes(documentToAddFromDropdown)) {
      append({ name: documentToAddFromDropdown, description: "" });
      toast({ title: "Document Added", description: `"${documentToAddFromDropdown}" added to requirements.` });
      setDocumentToAddFromDropdown(""); 
    } else if (documentToAddFromDropdown) {
      toast({ title: "Already Added", description: `"${documentToAddFromDropdown}" is already in the list or invalid selection.`, variant: "default" });
      setDocumentToAddFromDropdown("");
    }
  };

  const handleLoadTemplate = () => {
    if (!selectedTemplateName) {
      toast({ title: "No Template Selected", description: "Please select a template first.", variant: "default" });
      return;
    }
    const template = SAFETY_FILE_TEMPLATES.find(t => t.name === selectedTemplateName);
    if (!template) {
      toast({ title: "Template Not Found", description: "Could not find the selected template.", variant: "destructive" });
      return;
    }

    const currentDocsInForm = form.getValues('requiredDocuments').map(doc => doc.name);
    let addedCount = 0;
    let existingCount = 0;

    template.documents.forEach(docName => {
      if (!currentDocsInForm.includes(docName)) {
        append({ name: docName, description: "" }); // Add with empty description, auditor can edit
        addedCount++;
      } else {
        existingCount++;
      }
    });
    
    let toastMessage = `Added ${addedCount} document(s) from template "${template.name}".`;
    if (existingCount > 0) {
      toastMessage += ` ${existingCount} document(s) were already present.`;
    }
    toast({ title: "Template Applied", description: toastMessage });
    setSelectedTemplateName(""); // Clear template selection
  };

  const filteredPredefinedDocuments = AUDITOR_PREDEFINED_DOCUMENTS.filter(
    docName => !currentRequiredDocNames.includes(docName)
  );

  function onSubmit(values: SafetyFileFormValues) {
    // console.log("Safety File Created:", values); // Removed for deployment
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
            <CardTitle>Select Pre-built Template (Optional)</CardTitle>
            <ShadcnCardDescription>
              Load a set of common documents for a specific project type. You can modify the list afterwards.
            </ShadcnCardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <Select value={selectedTemplateName} onValueChange={setSelectedTemplateName}>
                <SelectTrigger className="w-full sm:flex-grow">
                  <SelectValue placeholder="-- Select a template --" />
                </SelectTrigger>
                <SelectContent style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {SAFETY_FILE_TEMPLATES.map((template) => (
                    <SelectItem key={template.name} value={template.name}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" onClick={handleLoadTemplate} disabled={!selectedTemplateName} className="w-full mt-2 sm:mt-0 sm:w-auto">
                <FileStack className="mr-2 h-4 w-4" /> Load Template Documents
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Add Standard Document Individually</CardTitle>
            <ShadcnCardDescription>
              Select a predefined document from the list and click 'Add Document', or add custom documents below.
            </ShadcnCardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <Select value={documentToAddFromDropdown} onValueChange={setDocumentToAddFromDropdown}>
                <SelectTrigger className="w-full sm:flex-grow">
                  <SelectValue placeholder="-- Select a standard document to add --" />
                </SelectTrigger>
                <SelectContent style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {filteredPredefinedDocuments.map((docName) => (
                    <SelectItem key={docName} value={docName}>
                      {docName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" onClick={handleAddSelectedDocument} disabled={!documentToAddFromDropdown} className="w-full mt-2 sm:mt-0 sm:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Selected Document
              </Button>
            </div>
             {filteredPredefinedDocuments.length === 0 && AUDITOR_PREDEFINED_DOCUMENTS.length > 0 && (
                <p className="text-sm text-muted-foreground text-center pt-2">All standard documents have been added or are part of the current selection.</p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Required Documents for this Safety File</CardTitle>
             <ShadcnCardDescription>
              Review documents added from templates or standard list, edit descriptions, or add/remove custom ones.
            </ShadcnCardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {fields.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No documents added yet. Select from templates, standard documents above, or add a custom one.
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
              name="requiredDocuments" 
              render={({ fieldState }) => (
                <FormMessage>{fieldState.error?.message || fieldState.error?.root?.message}</FormMessage>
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

