
'use server';

/**
 * @fileOverview A flow for generating product card content.
 *
 * - generateProductCard - A function that generates content for a product card.
 * - GenerateProductCardInput - The input type for the generateProductCard function.
 * - GenerateProductCardOutput - The return type for the generateProductCard function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductCardInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  artisanName: z.string().describe("The artisan's name."),
  productDescription: z.string().describe('The description of the product.'),
  craft: z.string().describe('The artisan\'s craft type (e.g., Pottery, Weaving).'),
  price: z.number().describe('The price of the product.'),
  productImage: z.string().optional().describe(
    "A photo of the product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'. This is optional."
  ),
});
export type GenerateProductCardInput = z.infer<typeof GenerateProductCardInputSchema>;

const GenerateProductCardOutputSchema = z.object({
  cardTitle: z.string().describe('A catchy title for the product card.'),
  cardDescription: z.string().describe('A short, engaging description for the product card (max 20 words).'),
  imageHint: z.string().describe('Two keywords for a placeholder image that represents the product.'),
});
export type GenerateProductCardOutput = z.infer<typeof GenerateProductCardOutputSchema>;

export async function generateProductCard(input: GenerateProductCardInput): Promise<GenerateProductCardOutput> {
  return generateProductCardFlow(input);
}

const generateProductCardPrompt = ai.definePrompt({
  name: 'generateProductCardPrompt',
  input: {schema: GenerateProductCardInputSchema},
  output: {schema: GenerateProductCardOutputSchema},
  prompt: `You are an expert in creating compelling product marketing copy for artisan goods. Based on the product and artisan information, generate the content for a product card.
{{#if productImage}}
Use the provided image as the primary reference for the product.
Photo: {{media url=productImage}}
{{/if}}

Product Name: {{{productName}}}
Artisan: {{{artisanName}}} ({{{craft}}})
Description: {{{productDescription}}}

Generate the following:
1.  **Card Title**: A short, catchy title for the product. If the provided product name is good, you can refine it or use it as inspiration.
2.  **Card Description**: A very short (max 20 words) and engaging description that captures the essence of the product.
3.  **Image Hint**: Two keywords for a placeholder image that represents the product, based on the image and text provided. Example: "ceramic pot".
`,
});

const generateProductCardFlow = ai.defineFlow(
  {
    name: 'generateProductCardFlow',
    inputSchema: GenerateProductCardInputSchema,
    outputSchema: GenerateProductCardOutputSchema,
  },
  async input => {
    const {output} = await generateProductCardPrompt(input);
    if (!output) {
      throw new Error('AI failed to generate product card content.');
    }
    return output;
  }
);
