
'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { handleGenerateCard, handleAddProduct } from '@/app/actions';
import { useRouter } from 'next/navigation';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Palette, Save, Upload } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type GenerateProductCardOutput } from '@/ai/flows/generate-product-card';
import { Textarea } from '../ui/textarea';
import type { Artisan } from '@/lib/types';
import { copyToClipboard } from '@/lib/utils';


const formSchema = z.object({
  productName: z.string().min(1, 'Product name is required.'),
  artisanName: z.string().min(1, "Artisan's name is required."),
  productDescription: z.string().min(1, 'Product description is required.'),
  craft: z.string().min(1, 'Craft is required.'),
  price: z.coerce.number().min(0, 'Price must be a positive number.'),
  location: z.string().optional(),
  artisanProfileImage: z.string().optional(),
  productImage: z.string().optional(),
});

type FormSchemaType = z.infer<typeof formSchema>;

type CardGeneratorProps = {
  artisans: Artisan[];
};

export function CardGenerator({ artisans }: CardGeneratorProps) {
  const [isGenerating, startGenerating] = useTransition();
  const [isSaving, startSaving] = useTransition();
  const [generatedCard, setGeneratedCard] = useState<GenerateProductCardOutput | null>(null);
  const [isTypingArtisan, setIsTypingArtisan] = useState(false);
  const [previewArtisanImage, setPreviewArtisanImage] = useState<string | null>(null);
  const [previewProductImage, setPreviewProductImage] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: '',
      artisanName: '',
      productDescription: '',
      craft: '',
      price: 0,
      location: '',
      artisanProfileImage: '',
      productImage: '',
    },
  });

  function onGenerate(values: FormSchemaType) {
    setGeneratedCard(null);
    startGenerating(async () => {
      const result = await handleGenerateCard(values);
      if (result.success && result.data) {
        setGeneratedCard(result.data);
        toast({
          title: 'Product Card Generated!',
          description: 'Your new product card is ready.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Uh oh! Something went wrong.',
          description: result.error,
        });
      }
    });
  }

  function onSave() {
    if (!generatedCard) return;
    
    startSaving(async () => {
      const productData = {
        ...form.getValues(),
        productName: generatedCard.cardTitle,
        productDescription: generatedCard.cardDescription,
        imageHint: generatedCard.imageHint,
      };

      const result = await handleAddProduct(productData);

      if (result.success) {
        toast({
          title: 'Product Saved!',
          description: "The new product has been added to the artisan's collection.",
        });
        router.refresh();
      } else {
        toast({
          variant: 'destructive',
          title: 'Failed to save product.',
          description: result.error,
        });
      }
    });
  }
  
  const handleArtisanChange = (value: string) => {
    if (value === 'new') {
      setIsTypingArtisan(true);
      form.setValue('artisanName', '');
      form.setValue('craft', '');
      form.setValue('location', '');
      form.setValue('artisanProfileImage', '');
      setPreviewArtisanImage(null);
    } else {
      setIsTypingArtisan(false);
      const artisan = artisans.find((a) => a.id === value);
      if (artisan) {
        form.setValue('artisanName', artisan.name);
        form.setValue('craft', artisan.craft);
        form.setValue('location', artisan.location);
      }
    }
  };

  const handleArtisanImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        form.setValue('artisanProfileImage', dataUrl);
        setPreviewArtisanImage(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        form.setValue('productImage', dataUrl);
        setPreviewProductImage(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCopy = async () => {
    if (!generatedCard) return;
    const success = await copyToClipboard(JSON.stringify(generatedCard, null, 2));
    if (success) {
      toast({ title: 'Copied card data to clipboard!' });
    } else {
      toast({ variant: 'destructive', title: 'Failed to copy to clipboard.' });
    }
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Product Card Generator</CardTitle>
          <CardDescription>
            Enter product details and our AI will generate a beautiful product card for you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onGenerate)} className="space-y-6">
              <FormField
                control={form.control}
                name="productName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                     <FormControl>
                        <Input placeholder="e.g., Sunrise Bliss Ceramic Mug" {...field} />
                      </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="productDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Description</FormLabel>
                     <FormControl>
                        <Textarea placeholder="Describe the product..." {...field} />
                      </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="productImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Image</FormLabel>
                    <FormControl>
                        <div className="flex items-center gap-4">
                        <Button asChild variant="outline" className="w-auto">
                            <label htmlFor="product-image-upload" className="cursor-pointer">
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Image
                            </label>
                        </Button>
                        <Input id="product-image-upload" type="file" accept="image/*" className="hidden" onChange={handleProductImageChange} />
                        {previewProductImage && <Image src={previewProductImage} alt="Preview" width={40} height={40} className="rounded-md aspect-video object-cover" />}
                        </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="artisanName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select an Artisan</FormLabel>
                     <Select onValueChange={(value) => handleArtisanChange(value)} >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose an existing artisan or add a new one" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {artisans.map((artisan) => (
                          <SelectItem key={artisan.id} value={artisan.id}>
                            {artisan.name}
                          </SelectItem>
                        ))}
                         <SelectItem value="new">
                            + Add new artisan
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {isTypingArtisan && (
                        <div className="space-y-2 pt-2">
                           <FormControl>
                             <Input placeholder="New Artisan's Name" {...field} />
                           </FormControl>
                        </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
               <div className="grid grid-cols-2 gap-4">
                  <FormField
                      control={form.control}
                      name="craft"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Craft</FormLabel>
                          <FormControl>
                          <Input placeholder="e.g., Pottery" {...field} disabled={!isTypingArtisan} />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                  <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Price ($)</FormLabel>
                          <FormControl>
                          <Input type="number" placeholder="e.g., 25.00" {...field} />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                </div>
                {isTypingArtisan && (
                  <>
                    <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Jaipur, Rajasthan" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                      control={form.control}
                      name="artisanProfileImage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Artisan Profile Image</FormLabel>
                          <FormControl>
                             <div className="flex items-center gap-4">
                               <Button asChild variant="outline" className="w-auto">
                                 <label htmlFor="artisan-image-upload" className="cursor-pointer">
                                   <Upload className="mr-2 h-4 w-4" />
                                   Upload Image
                                 </label>
                               </Button>
                               <Input id="artisan-image-upload" type="file" accept="image/*" className="hidden" onChange={handleArtisanImageChange} />
                               {previewArtisanImage && <Image src={previewArtisanImage} alt="Preview" width={40} height={40} className="rounded-full aspect-square object-cover" />}
                             </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}


              <Button type="submit" disabled={isGenerating} className="w-full">
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Palette className="mr-2 h-4 w-4" />
                )}
                Generate Product Card
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Generated Product Card</CardTitle>
          <CardDescription>
            Here is the AI-generated product card.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center">
          {isGenerating ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : generatedCard ? (
            <div className="w-full max-w-sm">
                <Card className="group h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
                    <CardHeader className="p-0">
                    <div className="relative aspect-video w-full">
                        <Image
                        src={previewProductImage || `https://picsum.photos/seed/${generatedCard.imageHint.replace(' ','-')}/600/400`}
                        alt={generatedCard.cardTitle}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        data-ai-hint={generatedCard.imageHint}
                        />
                    </div>
                    </CardHeader>
                    <CardContent className="p-4">
                        <h3 className="font-headline text-xl font-semibold">{generatedCard.cardTitle}</h3>
                        <p className="text-sm text-muted-foreground mt-1 h-10 overflow-hidden">
                            {generatedCard.cardDescription}
                        </p>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                        <p className="text-lg font-semibold text-primary">
                            ${Number(form.getValues('price')).toFixed(2)}
                        </p>
                    </CardFooter>
                </Card>
            </div>
          ) : (
             <p className="text-muted-foreground">Your generated card will appear here...</p>
          )}
        </CardContent>
         {generatedCard && (
            <CardFooter className='flex-col gap-2'>
            <Button
                className="w-full"
                disabled={isSaving}
                onClick={onSave}
            >
                {isSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Product
            </Button>
            <Button
                variant="secondary"
                className="w-full"
                disabled={isGenerating || isSaving}
                onClick={handleCopy}
            >
                Copy Card Data
            </Button>
            </CardFooter>
         )}
      </Card>
    </div>
  );
}
