
// This file is machine generated - changes may be lost.
'use server';
/**
 * @fileOverview Implements the AI auto-auditing functionality for safety files.
 *
 * - autoAuditSafetyFile - A function that initiates the auto-audit process.
 * - AutoAuditSafetyFileInput - The input type for the autoAuditSafetyFile function.
 * - AutoAuditSafetyFileOutput - The return type for the autoAuditSafetyFile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const AutoAuditSafetyFileInputSchema = z.object({
  fileData: z.string().describe('The safety file data in JSON format. It typically contains a list of documents with properties like name, status, and optionally expiry_date.'),
  requiredDocuments: z.array(z.string()).describe('A list of required document names.'),
  currentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('The current date in YYYY-MM-DD format. Use this to determine if documents are expired.'),
});
export type AutoAuditSafetyFileInput = z.infer<typeof AutoAuditSafetyFileInputSchema>;

const AuditErrorDetailSchema = z.object({
  documentName: z.string().describe('The name of the document with an error.'),
  errorDescription: z.string().describe('A description of the error (e.g., "Status is not approved or uploaded: [actual_status]").'),
});

const AutoAuditSafetyFileOutputSchema = z.object({
  missingDocuments: z.array(z.string()).describe('A list of names of missing documents.'),
  errors: z.array(AuditErrorDetailSchema).describe('A list of errors found in the documents, including the document name and error description.'),
  expiredDocuments: z.array(z.string()).describe('A list of names of expired documents.'),
});
export type AutoAuditSafetyFileOutput = z.infer<typeof AutoAuditSafetyFileOutputSchema>;

export async function autoAuditSafetyFile(input: AutoAuditSafetyFileInput): Promise<AutoAuditSafetyFileOutput> {
  return autoAuditSafetyFileFlow(input);
}

const autoAuditSafetyFilePrompt = ai.definePrompt({
  name: 'autoAuditSafetyFilePrompt',
  input: {
    schema: AutoAuditSafetyFileInputSchema,
  },
  output: {
    schema: AutoAuditSafetyFileOutputSchema,
  },
  prompt: `You are an AI expert in safety file auditing.
Your task is to audit the provided safety file data against a list of required documents.
Today's date is {{{currentDate}}}. Use this date to determine if any documents with an 'expiry_date' field are expired.
The safety file data is provided in JSON format. It usually contains an array of document objects, where each document object might have 'name', 'status', and 'expiry_date' fields.

You need to identify:
1.  **Missing Documents**: Compare the 'name' field of actual documents found in 'fileData' (if it's a list of documents) against the 'requiredDocuments' list. List the names of documents from 'requiredDocuments' that are not found in 'fileData'.
2.  **Expired Documents**: For each document in 'fileData' that has an 'expiry_date' field, check if this date is before the 'currentDate'. List the names of such expired documents.
3.  **Document Errors**: For each document in 'fileData', if it has a 'status' field, check if its value is neither 'approved' nor 'uploaded'. If it's something else (e.g., 'rejected', 'pending_review'), consider it an error. List the document's name and a description of this status error (e.g., "Status is [actual_status]").

Return your findings in the specified JSON output format.

Safety File Data (JSON string):
{{{fileData}}}

List of Required Document Names:
{{#each requiredDocuments}}
- {{{this}}}
{{/each}}`,
});

const autoAuditSafetyFileFlow = ai.defineFlow(
  {
    name: 'autoAuditSafetyFileFlow',
    inputSchema: AutoAuditSafetyFileInputSchema,
    outputSchema: AutoAuditSafetyFileOutputSchema,
  },
  async input => {
    const {output} = await autoAuditSafetyFilePrompt(input);
    return output!;
  }
);

