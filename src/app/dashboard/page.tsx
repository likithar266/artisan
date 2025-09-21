
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StoryGenerator } from '@/components/dashboard/story-generator';
import { MarketingGenerator } from '@/components/dashboard/marketing-generator';
import { CardGenerator } from '@/components/dashboard/card-generator';
import { Sparkles, Lightbulb, Palette } from 'lucide-react';
import { getArtisans, getProducts } from '@/app/actions';


export default async function DashboardPage() {
  const artisans = await getArtisans();
  const products = await getProducts();
  const isDataMissing = artisans.length === 0;

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
            Artisan AI Dashboard
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Empower your craft with the magic of AI.
          </p>
        </div>
        {isDataMissing && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md" role="alert">
            <p className="font-bold">No Data Found</p>
            <p>Your database is empty. Use the forms below to add artisans and products.</p>
          </div>
        )}
      </div>

      <Tabs defaultValue="card" className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:w-auto sm:grid-cols-3">
          <TabsTrigger value="card">
            <Palette className="mr-2 h-4 w-4" />
            Product Card
          </TabsTrigger>
          <TabsTrigger value="story">
            <Sparkles className="mr-2 h-4 w-4" />
            Story Generator
          </TabsTrigger>
          <TabsTrigger value="marketing">
            <Lightbulb className="mr-2 h-4 w-4" />
            Marketing Ideas
          </TabsTrigger>
        </TabsList>
        <TabsContent value="card" className="mt-6">
          <CardGenerator artisans={artisans} />
        </TabsContent>
        <TabsContent value="story" className="mt-6">
          <StoryGenerator artisans={artisans} />
        </TabsContent>
        <TabsContent value="marketing" className="mt-6">
          <MarketingGenerator products={products} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

    