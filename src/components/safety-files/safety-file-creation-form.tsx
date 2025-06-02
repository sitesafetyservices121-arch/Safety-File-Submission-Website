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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Save, Trash2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

const requiredDocumentSchema = z.object({
  name: z.string().min(1, "Document name is required."),
  description: z.string().optional(),
});

const safetyFileSchema = z.object({
  projectName: z.string().min(1, "Project name is required."),
  projectDescription: z.string().optional(),
  contractorEmail: z.string().email("Invalid contractor email."), // Simplified: in real app, select from users
  requiredDocuments: z.array(requiredDocumentSchema).min(1, "At least one required document must be added."),
});

type SafetyFileFormValues = z.infer<typeof safetyFileSchema>;

// Mock data for contractors - in a real app, this would come from an API
const mockContractors = [
  { id: "C001", name: "BuildWell Ltd.", email: "contact@buildwell.com" },
  { id: "C002", name: "SafeFix Solutions", email: "info@safefix.com" },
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
      requiredDocuments: [{ name: "", description: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "requiredDocuments",
  });

  function onSubmit(values: SafetyFileFormValues) {
    console.log("Safety File Created:", values);
    // TODO: Implement actual API call to create safety file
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
            <CardTitle>Required Documents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="p-4 border rounded-md space-y-4 relative bg-card-foreground/5">
                 <FormField
                  control={form.control}
                  name={`requiredDocuments.${index}.name`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Name #{index + 1}</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Site Safety Plan, Risk Assessment" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`requiredDocuments.${index}.description`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Specific requirements or details for this document." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {fields.length > 1 && (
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
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ name: "", description: "" })}
              className="mt-2"
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Add Document
            </Button>
            <FormField
              control={form.control}
              name="requiredDocuments"
              render={() => <FormMessage />} // For array-level errors like minLength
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
