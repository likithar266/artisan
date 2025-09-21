
'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { handleGenerateMarketing } from '@/app/actions';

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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Lightbulb } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Product } from '@/lib/types';
import { copyToClipboard } from '@/lib/utils';

const formSchema = z.object({
  productName: z.string().min(1, 'Please select a product.'),
  productDescription: z.string().min(1),
  craftType: z.string().min(1),
  targetAudience: z.string().min(3, 'Target audience is required.'),
  artisanGoals: z.string().min(3, 'Your goals are required.'),
});

type FormSchemaType = z.infer<typeof formSchema>;

type MarketingGeneratorProps = {
  products: Product[];
};

export function MarketingGenerator({ products }: MarketingGeneratorProps) {
  const [isPending, startTransition] = useTransition();
  const [generatedIdeas, setGeneratedIdeas] = useState('');
  const { toast } = useToast();

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: '',
      productDescription: '',
      craftType: '',
      targetAudience: '',
      artisanGoals: '',
    },
  });

  function onSubmit(values: FormSchemaType) {
    setGeneratedIdeas('');
    startTransition(async () => {
      const result = await handleGenerateMarketing(values);
      if (result.success) {
        setGeneratedIdeas(result.data!);
        toast({
          title: 'Marketing Ideas Generated!',
          description: 'Your new marketing plan is ready.',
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

  const handleProductChange = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      form.setValue('productName', product.name);
      form.setValue('productDescription', product.description);
      form.setValue('craftType', product.category);
    }
  };

  const handleCopy = async () => {
    if (!generatedIdeas) return;
    const success = await copyToClipboard(generatedIdeas);
    if (success) {
      toast({ title: 'Copied to clipboard!' });
    } else {
      toast({ variant: 'destructive', title: 'Failed to copy to clipboard.' });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Marketing Idea Generator</CardTitle>
          <CardDescription>
            Select a product and define your goals. AI will suggest marketing strategies for you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="productName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select a Product</FormLabel>
                     <Select onValueChange={(value) => handleProductChange(value)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose one of your products" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {products.map(product => (
                          <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Eco-conscious millennials, art collectors" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="artisanGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Goals</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Increase online sales, build a brand" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Lightbulb className="mr-2 h-4 w-4" />
                )}
                Generate Ideas
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Generated Marketing Ideas</CardTitle>
          <CardDescription>
            Here are some AI-powered marketing recommendations for your product.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {isPending ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div
              className="prose prose-stone dark:prose-invert max-w-none text-sm h-full overflow-auto rounded-md border p-4 bg-background"
            >
              {generatedIdeas ? (
                <div className="whitespace-pre-wrap font-body text-foreground">
                  {generatedIdeas}
                </div>
              ) : (
                 <p className="text-muted-foreground">Your generated ideas will appear here...</p>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button
            variant="secondary"
            className="w-full"
            disabled={!generatedIdeas || isPending}
            onClick={handleCopy}
          >
            Copy Ideas
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
