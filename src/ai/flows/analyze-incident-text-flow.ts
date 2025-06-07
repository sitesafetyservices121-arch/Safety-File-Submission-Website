
'use server';
/**
 * @fileOverview Provides an AI flow to analyze incident text and suggest type and severity.
 *
 * - analyzeIncidentText - A function that takes incident text and returns suggested classification.
 * - AnalyzeIncidentTextFlowInput - The input type for the analyzeIncidentText function.
 * - AnalyzeIncidentTextFlowOutput - The return type for the analyzeIncidentText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { IncidentType, IncidentSeverity } from '@/types';
import { incidentTypes, incidentSeverities } from '@/types';

const AnalyzeIncidentTextFlowInputSchema = z.object({
  incidentText: z.string().min(10, {message: "Incident text must be at least 10 characters."}).describe('The detailed description of the incident.'),
});
export type AnalyzeIncidentTextFlowInput = z.infer<typeof AnalyzeIncidentTextFlowInputSchema>;

const AnalyzeIncidentTextFlowOutputSchema = z.object({
  suggestedType: z.custom<IncidentType>((val) => incidentTypes.includes(val as IncidentType), {
    message: "AI returned an invalid incident type."
  }).describe('The suggested incident type based on the analysis. Must be one of: "Accident", "Incident", "Near Miss".'),
  suggestedSeverity: z.custom<IncidentSeverity>((val) => incidentSeverities.includes(val as IncidentSeverity), {
    message: "AI returned an invalid severity level."
  }).describe('The suggested incident severity. Must be one of: "Minor", "Moderate", "Major", "Critical".'),
  justification: z.string().describe('A brief explanation for the suggested type and severity.'),
});
export type AnalyzeIncidentTextFlowOutput = z.infer<typeof AnalyzeIncidentTextFlowOutputSchema>;

export async function analyzeIncidentText(input: AnalyzeIncidentTextFlowInput): Promise<AnalyzeIncidentTextFlowOutput> {
  return analyzeIncidentTextInternalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeIncidentTextPrompt',
  input: {schema: AnalyzeIncidentTextFlowInputSchema},
  output: {schema: AnalyzeIncidentTextFlowOutputSchema},
  prompt: `You are an expert safety incident classifier.
Your task is to analyze the provided incident description and suggest the most appropriate incident type and severity level.

Allowed Incident Types: ${incidentTypes.join(', ')}.
Allowed Severity Levels: ${incidentSeverities.join(', ')}.

Incident Description:
{{{incidentText}}}

Based on this description, provide:
1.  'suggestedType': The most fitting incident type.
2.  'suggestedSeverity': The most appropriate severity level.
3.  'justification': A concise (1-2 sentences) explanation for your choices.

Ensure your output is a valid JSON object matching the specified output schema.
Prioritize accuracy in classification. For example, if there was an injury, it's likely an 'Accident'. A 'Near Miss' involves no injury or damage but had the potential. An 'Incident' could be a security breach or minor environmental spill without injury.
Severity depends on the impact or potential impact: 'Minor' (first aid, small spill), 'Moderate' (medical treatment beyond first aid, localized impact), 'Major' (hospitalization, significant disruption/damage), 'Critical' (fatality, extensive damage, large-scale evacuation).
`,
});

const analyzeIncidentTextInternalFlow = ai.defineFlow(
  {
    name: 'analyzeIncidentTextInternalFlow',
    inputSchema: AnalyzeIncidentTextFlowInputSchema,
    outputSchema: AnalyzeIncidentTextFlowOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate an analysis for the incident text.');
    }
    // Ensure the AI output strictly adheres to enum values (Zod custom validation handles this)
    return output;
  }
);
