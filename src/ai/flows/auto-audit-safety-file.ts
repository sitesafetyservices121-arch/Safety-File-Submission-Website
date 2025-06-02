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
  fileData: z.string().describe('The safety file data in JSON format.'),
  requiredDocuments: z.array(z.string()).describe('A list of required document names.'),
});
export type AutoAuditSafetyFileInput = z.infer<typeof AutoAuditSafetyFileInputSchema>;

const AutoAuditSafetyFileOutputSchema = z.object({
  missingDocuments: z.array(z.string()).describe('A list of missing documents.'),
  errors: z.array(z.string()).describe('A list of errors found in the documents.'),
  expiredDocuments: z.array(z.string()).describe('A list of expired documents.'),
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
  prompt: `You are an AI expert in safety file auditing. You will receive safety file data and a list of required documents.  You will identify missing documents, errors, and expired documents. Return the result in JSON format.\n\nSafety File Data: {{{fileData}}}\nRequired Documents: {{#each requiredDocuments}}{{{this}}}\n{{/each}}`,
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

