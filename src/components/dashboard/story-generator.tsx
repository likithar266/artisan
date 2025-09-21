
'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { handleGenerateStory, handleUpdateArtisanStory } from '@/app/actions';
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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Save } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import type { Artisan } from '@/lib/types';
import { copyToClipboard } from '@/lib/utils';

const formSchema = z.object({
  artisanName: z.string().min(2, {
    message: 'Artisan name must be at least 2 characters.',
  }),
  craftName: z.string().min(2, {
    message: 'Craft name must be at least 2 characters.',
  }),
  craftHeritage: z.string().min(10, {
    message: 'Please provide more detail about the craft heritage.',
  }),
  craftProcess: z.string().min(10, {
    message: 'Please provide more detail about the craft process.',
  }),
});

type StoryGeneratorProps = {
  artisans: Artisan[];
};

export function StoryGenerator({ artisans }: StoryGeneratorProps) {
  const [isGenerating, startGenerating] = useTransition();
  const [isSaving, startSaving] = useTransition();
  const [generatedStory, setGeneratedStory] = useState('');
  const [selectedArtisanId, setSelectedArtisanId] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artisanName: '',
      craftName: '',
      craftHeritage: '',
      craftProcess: '',
    },
  });

  function onGenerate(values: z.infer<typeof formSchema>) {
    setGeneratedStory('');
    startGenerating(async () => {
      const result = await handleGenerateStory(values);
      if (result.success) {
        setGeneratedStory(result.data!);
        toast({
          title: 'Story Generated!',
          description: 'Your artisan story has been successfully created.',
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
    if (!generatedStory || !selectedArtisanId) return;

    startSaving(async () => {
      const result = await handleUpdateArtisanStory({
        artisanId: selectedArtisanId,
        story: generatedStory,
      });

      if (result.success) {
        toast({
          title: 'Artisan Story Saved!',
          description: "The artisan's story has been updated.",
        });
        router.refresh();
      } else {
        toast({
          variant: 'destructive',
          title: 'Failed to save story.',
          description: result.error,
        });
      }
    });
  }


  const handleArtisanChange = (artisanId: string) => {
    setSelectedArtisanId(artisanId);
    const artisan = artisans.find((a) => a.id === artisanId);
    if (artisan) {
      form.setValue('artisanName', artisan.name);
      form.setValue('craftName', artisan.craftName);
      form.setValue('craftHeritage', artisan.craftHeritage);
      form.setValue('craftProcess', artisan.craftProcess);
    }
  };

  const handleCopy = async () => {
    if (!generatedStory) return;
    const success = await copyToClipboard(generatedStory);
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
          <CardTitle>AI Artisan Story Generator</CardTitle>
          <CardDescription>
            Tell us about yourself and your craft, and our AI will write a
            captivating story for your profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onGenerate)} className="space-y-6">
              <FormItem>
                <FormLabel>Select an Artisan</FormLabel>
                <Select onValueChange={(value) => handleArtisanChange(value)}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an artisan to generate a story" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {artisans.map((artisan) => (
                      <SelectItem key={artisan.id} value={artisan.id}>
                        {artisan.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="artisanName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Artisan Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Priya Sharma" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="craftName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Craft Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Blue Pottery" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="craftHeritage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Craft Heritage</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the history and cultural significance of your craft..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="craftProcess"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Craft Process</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Explain the unique steps and techniques you use..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isGenerating} className="w-full">
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate Story
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Generated Story</CardTitle>
          <CardDescription>
            Here is the AI-generated story. You can copy it or refine the inputs
            and generate again.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {isGenerating ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Textarea
              readOnly
              value={generatedStory}
              placeholder="Your generated story will appear here..."
              className="h-full resize-none bg-background text-base"
            />
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
            {generatedStory && (
              <Button className="w-full" disabled={isSaving || isGenerating} onClick={onSave}>
                {isSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Story
              </Button>
            )}
            <Button
              variant="secondary"
              className="w-full"
              disabled={!generatedStory || isGenerating}
              onClick={handleCopy}
            >
              Copy Story
            </Button>
          </CardFooter>
      </Card>
    </div>
  );
}
