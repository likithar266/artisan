
'use server';
import {
  generateArtisanStory,
  type GenerateArtisanStoryInput,
} from '@/ai/flows/generate-artisan-story';
import {
  getMarketingRecommendations,
  type GetMarketingRecommendationsInput,
} from '@/ai/flows/get-marketing-recommendations';
import {
  generateProductCard,
  type GenerateProductCardInput,
} from '@/ai/flows/generate-product-card';
import {
  enhanceProductImage,
  type EnhanceProductImageInput,
} from '@/ai/flows/enhance-product-image';
import { z } from 'zod';
import type { Artisan, Product, ImagePlaceholder } from '@/lib/types';
import placeholderData from '@/lib/placeholder-images.json';
import { revalidatePath } from 'next/cache';

// --- In-Memory Data Store Singleton ---
type MemoryStore = {
  artisans: Artisan[];
  products: Product[];
  images: ImagePlaceholder[];
};

// Use a symbol to ensure a unique key for the global store in development
const memoryStoreKey = Symbol.for('app.memoryStore');

/**
 * Returns a singleton instance of the in-memory data store.
 * This function ensures that the data store is initialized only once
 * per server lifetime, making data persist across requests.
 */
function getMemoryStore(): MemoryStore {
  const globalStore = global as typeof global & { [memoryStoreKey]: MemoryStore };
  
  if (!globalStore[memoryStoreKey]) {
    // If the store doesn't exist on the global object, create it.
    // This deep copy ensures the original JSON data isn't mutated.
    globalStore[memoryStoreKey] = JSON.parse(JSON.stringify(placeholderData));
  }
  
  return globalStore[memoryStoreKey];
}

const memoryStore = getMemoryStore();

// --- In-Memory Data Accessors ---

export async function getArtisans(): Promise<Artisan[]> {
  return memoryStore.artisans;
}

export async function getArtisan(id: string): Promise<Artisan | undefined> {
  return memoryStore.artisans.find(a => a.id === id);
}

export async function getProducts(): Promise<Product[]> {
  return memoryStore.products;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return memoryStore.products.find(p => p.id === id);
}

export async function getProductsByArtisan(artisanId: string): Promise<Product[]> {
  return memoryStore.products.filter(p => p.artisanId === artisanId);
}

export async function getImages(): Promise<ImagePlaceholder[]> {
  return memoryStore.images;
}

export async function getImage(id: string): Promise<ImagePlaceholder | undefined> {
  if (!id) return undefined;
  return memoryStore.images.find(img => img.id === id);
}


// --- AI Generation Handlers ---

const storySchema = z.object({
  artisanName: z.string().min(1, 'Artisan name is required.'),
  craftName: z.string().min(1, 'Craft name is required.'),
  craftHeritage: z.string().min(1, 'Craft heritage is required.'),
  craftProcess: z.string().min(1, 'Craft process is required.'),
});

export async function handleGenerateStory(values: GenerateArtisanStoryInput) {
  const validatedFields = storySchema.safeParse(values);
  if (!validatedFields.success) {
    return { success: false, error: 'Invalid input.' };
  }
  
  try {
    const result = await generateArtisanStory(validatedFields.data);
    return { success: true, data: result.story };
  } catch (error) {
    console.error('Error generating artisan story:', error);
    return { success: false, error: 'Failed to generate story. Please try again.' };
  }
}

const marketingSchema = z.object({
  productName: z.string().min(1, 'Product name is required.'),
  productDescription: z.string().min(1, 'Product description is required.'),
  craftType: z.string().min(1, 'Craft type is required.'),
  targetAudience: z.string().min(1, 'Target audience is required.'),
  artisanGoals: z.string().min(1, 'Artisan goals is required.'),
});

export async function handleGenerateMarketing(values: GetMarketingRecommendationsInput) {
   const validatedFields = marketingSchema.safeParse(values);
   if (!validatedFields.success) {
     return { success: false, error: 'Invalid input.' };
   }

  try {
    const result = await getMarketingRecommendations(validatedFields.data);
    return { success: true, data: result.marketingRecommendations };
  } catch (error) {
    console.error('Error generating marketing recommendations:', error);
    return { success: false, error: 'Failed to generate recommendations. Please try again.' };
  }
}

const cardSchema = z.object({
  productName: z.string().min(1, 'Product name is required.'),
  artisanName: z.string().min(1, "Artisan's name is required."),
  productDescription: z.string().min(1, 'Product description is required.'),
  craft: z.string().min(1, 'Craft type is required.'),
  price: z.coerce.number().min(0, 'Price must be a positive number.'),
  productImage: z.string().optional(),
});


export async function handleGenerateCard(values: GenerateProductCardInput) {
  const validatedFields = cardSchema.safeParse(values);
  if (!validatedFields.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await generateProductCard(validatedFields.data);
    return { success: true, data: result };
  } catch (error)
 {
    console.error('Error generating product card:', error);
    return { success: false, error: 'Failed to generate product card. Please try again.' };
  }
}


// --- In-Memory Write Handlers ---

const addProductSchema = z.object({
  productName: z.string().min(1, 'Product name is required'),
  productDescription: z.string().min(1, 'Product description is required'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  artisanName: z.string().min(1, 'Artisan name is required'),
  craft: z.string().min(1, 'Craft type is required'),
  imageHint: z.string().min(1, 'Image hint is required'),
  location: z.string().optional(),
  artisanProfileImage: z.string().optional(),
  productImage: z.string().optional(),
});

export async function handleAddProduct(values: z.infer<typeof addProductSchema>) {
  const validatedFields = addProductSchema.safeParse(values);
  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.errors.map(e => e.message).join(', ');
    return { success: false, error: `Invalid input: ${errorMessages}` };
  }
  
  try {
    let artisan = memoryStore.artisans.find(a => a.name === values.artisanName);
    
    if (!artisan) {
        // Create a new artisan
        const newArtisanId = `artisan-${Date.now()}`;
        const newArtisanProfileImageId = `artisan-profile-${Date.now()}`;
        const newArtisan: Artisan = {
            id: newArtisanId,
            name: values.artisanName,
            craft: values.craft,
            location: values.location || 'Unknown',
            story: 'A new artisan with amazing talent.',
            profileImage: newArtisanProfileImageId,
            craftName: values.craft,
            craftHeritage: 'A rich tradition of craftsmanship.',
            craftProcess: 'Handmade with passion and expertise.',
        };
        memoryStore.artisans.push(newArtisan);
        artisan = newArtisan;
        
        // Add artisan profile image
        const newArtisanImage: ImagePlaceholder = {
            id: newArtisanProfileImageId,
            description: `Profile of ${newArtisan.name}`,
            imageUrl: values.artisanProfileImage || `https://picsum.photos/seed/a${newArtisanId}/400/400`,
            imageHint: 'artisan portrait',
        };
        memoryStore.images.push(newArtisanImage);
    }

    // Enhance product image if provided
    let productImageUrl = `https://picsum.photos/seed/${values.imageHint.replace(/ /g, '-')}/600/400`;
    if (values.productImage) {
      try {
        const enhancedImage = await enhanceProductImage({ productImageDataUri: values.productImage });
        productImageUrl = enhancedImage.enhancedImageUrl;
      } catch (e) {
        console.error("Image enhancement failed, using uploaded image directly.", e);
        productImageUrl = values.productImage;
      }
    }
    
    const newProductImageId = `product-image-${Date.now()}`;
    const newProductImage: ImagePlaceholder = {
        id: newProductImageId,
        description: values.productName,
        imageUrl: productImageUrl,
        imageHint: values.imageHint,
    };
    memoryStore.images.push(newProductImage);

    const newProductId = `product-${Date.now()}`;
    const newProduct: Product = {
      id: newProductId,
      artisanId: artisan.id,
      name: values.productName,
      description: values.productDescription,
      price: values.price,
      images: [newProductImageId],
      category: values.craft,
      materials: 'N/A',
      techniques: 'Handmade',
      inspiration: 'AI Generated',
      keyFeatures: 'Unique design',
    };
    memoryStore.products.push(newProduct);
    
    revalidatePath('/');
    revalidatePath('/dashboard');

    return { success: true };
  } catch (error) {
    console.error('Error adding product:', error);
    return { success: false, error: 'Failed to add product. Please try again.' };
  }
}

const updateArtisanStorySchema = z.object({
  artisanId: z.string().min(1, 'Artisan ID is required.'),
  story: z.string().min(1, 'Story is required.'),
});

export async function handleUpdateArtisanStory(values: z.infer<typeof updateArtisanStorySchema>) {
  const validatedFields = updateArtisanStorySchema.safeParse(values);
  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.errors.map(e => e.message).join(', ');
    return { success: false, error: `Invalid input: ${errorMessages}` };
  }

  try {
    const artisanIndex = memoryStore.artisans.findIndex(a => a.id === validatedFields.data.artisanId);
    if (artisanIndex === -1) {
      return { success: false, error: 'Artisan not found.' };
    }
    memoryStore.artisans[artisanIndex].story = validatedFields.data.story;
    revalidatePath(`/artisans/${validatedFields.data.artisanId}`);
    return { success: true };
  } catch (error) {
    console.error('Error updating artisan story:', error);
    return { success: false, error: 'Failed to update story. Please try again.' };
  }
}

const deleteArtisanSchema = z.object({
  artisanId: z.string().min(1, 'Artisan ID is required.'),
});

export async function handleDeleteArtisan(values: z.infer<typeof deleteArtisanSchema>) {
  const validatedFields = deleteArtisanSchema.safeParse(values);
if (!validatedFields.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const artisanId = validatedFields.data.artisanId;
    const artisanToDelete = memoryStore.artisans.find(a => a.id === artisanId);
    
    if (!artisanToDelete) {
      return { success: false, error: 'Artisan not found.' };
    }

    // Delete artisan
    memoryStore.artisans = memoryStore.artisans.filter(a => a.id !== artisanId);

    // Delete artisan's profile image
    if (artisanToDelete.profileImage) {
      memoryStore.images = memoryStore.images.filter(i => i.id !== artisanToDelete.profileImage);
    }
    
    // Find and delete artisan's products
    const productsToDelete = memoryStore.products.filter(p => p.artisanId === artisanId);
    const productImagesToDelete = productsToDelete.flatMap(p => p.images);

    memoryStore.products = memoryStore.products.filter(p => p.artisanId !== artisanId);
    memoryStore.images = memoryStore.images.filter(i => !productImagesToDelete.includes(i.id));

    revalidatePath('/');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Error deleting artisan:', error);
    return { success: false, error: 'Failed to delete artisan. Please try again.' };
  }
}

const deleteProductSchema = z.object({
  productId: z.string().min(1, 'Product ID is required.'),
});

export async function handleDeleteProduct(values: z.infer<typeof deleteProductSchema>) {
  const validatedFields = deleteProductSchema.safeParse(values);
  if (!validatedFields.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const productId = validatedFields.data.productId;
    const productToDelete = memoryStore.products.find(p => p.id === productId);

    if (productToDelete) {
      // Delete product
      memoryStore.products = memoryStore.products.filter(p => p.id !== productId);
      // Delete associated images
      if (productToDelete.images) {
        memoryStore.images = memoryStore.images.filter(i => !productToDelete.images.includes(i.id));
      }
    }
    revalidatePath('/');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Error deleting product:', error);
    return { success: false, error: 'Failed to delete product. Please try again.' };
  }
}
