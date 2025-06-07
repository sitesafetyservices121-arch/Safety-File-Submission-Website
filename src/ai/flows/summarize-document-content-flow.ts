
'use server';
/**
 * @fileOverview Provides an AI flow to summarize document content, extract key entities, purpose, and potential compliance issues.
 *
 * - summarizeDocumentContent - A function that takes document text and returns a detailed analysis.
 * - SummarizeDocumentContentInput - The input type for the summarizeDocumentContent function.
 * - SummarizeDocumentContentOutput - The return type for the summarizeDocumentContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDocumentContentInputSchema = z.object({
  documentText: z.string().describe('The full text content of the document to be analyzed.'),
  fileName: z.string().describe('The name of the file being analyzed, for context.').optional(),
});
export type SummarizeDocumentContentInput = z.infer<typeof SummarizeDocumentContentInputSchema>;

export const SummarizeDocumentContentOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the document, highlighting key safety points, action items, or critical information.'),
  documentPurpose: z.string().describe('A single sentence describing the primary purpose of this document. Example: "To outline the safety procedures for working at heights on the Alpha Site."'),
  keyEntities: z.array(z.object({
    type: z.string().describe('The category of the extracted entity. Examples: Date, Regulation, Person, Organization, Location, Safety Equipment, Procedure, Hazard.'),
    value: z.string().describe('The actual text of the extracted entity. Example: "2024-07-15", "OHS Act Section 8", "John Doe", "Scaffolding", "Emergency Shutdown Procedure".')
  })).describe('Key entities extracted from the document content. Focus on items relevant to safety and compliance.'),
  potentialComplianceIssues: z.array(z.string()).describe('A list of potential compliance issues, missing standard safety statements, or areas needing attention identified from the document text. Each item should be a concise observation. Examples: "No explicit mention of emergency contact details.", "Required PPE for confined space entry is not listed.", "Signature and date missing from approval section if applicable."')
});
export type SummarizeDocumentContentOutput = z.infer<typeof SummarizeDocumentContentOutputSchema>;

export async function summarizeDocumentContent(input: SummarizeDocumentContentInput): Promise<SummarizeDocumentContentOutput> {
  return summarizeDocumentContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeDocumentContentPrompt',
  input: {schema: SummarizeDocumentContentInputSchema},
  output: {schema: SummarizeDocumentContentOutputSchema},
  prompt: `You are an AI assistant specializing in analyzing safety documents for construction and industrial sites. 
Your task is to meticulously analyze the following document content. 
If a filename is provided, use it for context.

Provide the following in your analysis, adhering strictly to the JSON output format:

1.  **documentPurpose**: A single, concise sentence clearly stating the main purpose of this document. (e.g., "To outline the safety protocols for operating cranes on Project X.")
2.  **summary**: A concise summary (2-4 sentences) of the document. Focus on:
    *   Key safety protocols mentioned.
    *   Important procedures or action items.
    *   Critical warnings or compliance requirements.
3.  **keyEntities**: Extract key entities relevant to safety and compliance. For each entity, provide its 'type' and 'value'.
    *   Examples of types: 'Date', 'Regulation' (e.g., "OHS Act Section 8", "CR 8(1)"), 'Person', 'Organization', 'Location', 'Safety Equipment' (e.g., "Safety Harness", "Respirator"), 'Procedure' (e.g., "Lockout/Tagout Procedure"), 'Hazard' (e.g., "Working at Height", "Chemical Exposure").
    *   Extract up to 5-7 of the most significant entities.
4.  **potentialComplianceIssues**: Identify and list up to 3-5 potential compliance issues, missing standard safety statements, or areas that might need closer review. These should be specific observations based *only* on the provided text.
    *   Phrase these as observations. Examples: "Emergency contact information section appears to be missing or incomplete.", "Specific PPE for Task Y is not detailed.", "If this document requires approval, the signature and date fields are not evident in the text."

{{#if fileName}}
Document Name: {{{fileName}}}
{{/if}}

Document Content:
{{{documentText}}}

Ensure your output is a valid JSON object matching the specified output schema.
`,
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
      // Basic check, could be expanded if other fields are mandatory
      throw new Error('AI failed to generate a comprehensive analysis for the document.');
    }
    return output;
  }
);

