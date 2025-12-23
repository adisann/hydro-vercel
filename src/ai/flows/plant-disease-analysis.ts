'use server';

/**
 * @fileOverview An AI agent for detailed plant disease analysis, including severity and treatment advice.
 *
 * - analyzePlantForDisease - A function that handles the plant disease analysis process.
 * - AnalyzePlantForDiseaseInput - The input type for the analyzePlantForDisease function.
 * - AnalyzePlantForDiseaseOutput - The return type for the analyzePlantForDisease function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePlantForDiseaseInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePlantForDiseaseInput = z.infer<typeof AnalyzePlantForDiseaseInputSchema>;

const AnalyzePlantForDiseaseOutputSchema = z.object({
  diseaseName: z.string().describe('The name of the identified disease.'),
  symptoms: z.string().describe('The symptoms of the disease.'),
  severity: z.string().describe('The severity of the disease (e.g., low, medium, high).'),
  treatmentAdvice: z.string().describe('Detailed treatment advice for the disease, including specific steps and products if applicable.'),
});
export type AnalyzePlantForDiseaseOutput = z.infer<typeof AnalyzePlantForDiseaseOutputSchema>;

export async function analyzePlantForDisease(input: AnalyzePlantForDiseaseInput): Promise<AnalyzePlantForDiseaseOutput> {
  return analyzePlantForDiseaseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePlantForDiseasePrompt',
  input: {schema: AnalyzePlantForDiseaseInputSchema},
  output: {schema: AnalyzePlantForDiseaseOutputSchema},
  prompt: `You are an expert in plant pathology. Analyze the provided plant photo and identify potential diseases, along with their symptoms, severity, and comprehensive treatment advice. Respond in Bahasa Indonesia.\n\nPhoto: {{media url=photoDataUri}}\n\nRespond with the disease name, symptoms, severity, and detailed treatment advice. Provide specific steps and product recommendations when available. Use Bahasa Indonesia.\n`,
});

const analyzePlantForDiseaseFlow = ai.defineFlow(
  {
    name: 'analyzePlantForDiseaseFlow',
    inputSchema: AnalyzePlantForDiseaseInputSchema,
    outputSchema: AnalyzePlantForDiseaseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
