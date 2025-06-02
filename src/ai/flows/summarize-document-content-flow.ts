
'use server';
/**
 * @fileOverview Provides an AI flow to summarize document content.
 *
 * - summarizeDocumentContent - A function that takes document text and returns a summary.
 * - SummarizeDocumentContentInput - The input type for the summarizeDocumentContent function.
 * - SummarizeDocumentContentOutput - The return type for the summarizeDocumentContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDocumentContentInputSchema = z.object({
  documentText: z.string().describe('The full text content of the document to be summarized.'),
  fileName: z.string().describe('The name of the file being summarized, for context.').optional(),
});
export type SummarizeDocumentContentInput = z.infer<typeof SummarizeDocumentContentInputSchema>;

const SummarizeDocumentContentOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the document, highlighting key safety points, action items, or critical information.'),
});
export type SummarizeDocumentContentOutput = z.infer<typeof SummarizeDocumentContentOutputSchema>;

export async function summarizeDocumentContent(input: SummarizeDocumentContentInput): Promise<SummarizeDocumentContentOutput> {
  return summarizeDocumentContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeDocumentContentPrompt',
  input: {schema: SummarizeDocumentContentInputSchema},
  output: {schema: SummarizeDocumentContentOutputSchema},
  prompt: `You are an AI assistant specializing in safety documents. Your task is to provide a concise summary of the following document content. 
If a filename is provided, use it for context. Focus on:
- Key safety protocols mentioned.
- Important procedures or action items.
- Critical warnings or compliance requirements.
- Overall purpose of the document.

Keep the summary informative and easy to understand.

{{#if fileName}}
Document Name: {{{fileName}}}
{{/if}}
Document Content:
{{{documentText}}}`,
});

const summarizeDocumentContentFlow = ai.defineFlow(
  {
    name: 'summarizeDocumentContentFlow',
    inputSchema: SummarizeDocumentContentInputSchema,
    outputSchema: SummarizeDocumentContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output || !output.summary || output.summary.trim() === '') {
      throw new Error('AI failed to generate a summary for the document.');
    }
    return output;
  }
);

