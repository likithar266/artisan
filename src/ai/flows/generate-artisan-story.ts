// src/ai/flows/generate-artisan-story.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating compelling stories about artisans and their crafts.
 *
 * - generateArtisanStory - A function that generates an artisan story.
 * - GenerateArtisanStoryInput - The input type for the generateArtisanStory function.
 * - GenerateArtisanStoryOutput - The return type for the generateArtisanStory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateArtisanStoryInputSchema = z.object({
  artisanName: z.string().describe('The name of the artisan.'),
  craftName: z.string().describe('The name of the craft.'),
  craftHeritage: z.string().describe('The heritage and cultural significance of the craft.'),
  craftProcess: z.string().describe('The unique processes involved in creating the craft.'),
});
export type GenerateArtisanStoryInput = z.infer<typeof GenerateArtisanStoryInputSchema>;

const GenerateArtisanStoryOutputSchema = z.object({
  story: z.string().describe('A compelling story about the artisan and their craft.'),
});
export type GenerateArtisanStoryOutput = z.infer<typeof GenerateArtisanStoryOutputSchema>;

export async function generateArtisanStory(input: GenerateArtisanStoryInput): Promise<GenerateArtisanStoryOutput> {
  return generateArtisanStoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateArtisanStoryPrompt',
  input: {schema: GenerateArtisanStoryInputSchema},
  output: {schema: GenerateArtisanStoryOutputSchema},
  prompt: `You are a professional storyteller specializing in crafting compelling narratives about artisans and their crafts.

  Based on the information provided, create a captivating story that highlights the artisan's personal journey, the heritage of the craft, and the unique processes involved.

  Artisan Name: {{{artisanName}}}
  Craft Name: {{{craftName}}}
  Craft Heritage: {{{craftHeritage}}}
  Craft Process: {{{craftProcess}}}

  Your story should:
  - Evoke emotion and connect with the reader.
  - Emphasize the cultural significance of the craft.
  - Highlight the artisan's passion and dedication.
  - Be suitable for use on a marketplace platform to attract customers.

  Write a story of approximately 200-300 words.
  `,
});

const generateArtisanStoryFlow = ai.defineFlow(
  {
    name: 'generateArtisanStoryFlow',
    inputSchema: GenerateArtisanStoryInputSchema,
    outputSchema: GenerateArtisanStoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
