import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getArtisan, getProductsByArtisan, getImage } from '@/app/actions';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Mail, MapPin } from 'lucide-react';
import type { ImagePlaceholder, Product } from '@/lib/types';


type ArtisanPageProps = {
  params: {
    id: string;
  };
};

export default async function ArtisanPage({ params }: ArtisanPageProps) {
  const artisan = await getArtisan(params.id);

  if (!artisan) {
    notFound();
  }

  const artisanProducts = await getProductsByArtisan(artisan.id);
  const artisanProfileImage = await getImage(artisan.profileImage);
  
  // We need to fetch all images for the products separately
  const productImagesPromises = artisanProducts.map(p => getImage(p.images[0]));
  const productImages = await Promise.all(productImagesPromises);


  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="sticky top-24">
            <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg mb-6">
              {artisanProfileImage && (
                <Image
                  src={artisanProfileImage.imageUrl}
                  alt={artisan.name}
                  fill
                  className="object-cover"
                  data-ai-hint={artisanProfileImage.imageHint}
                />
              )}
            </div>
            <h1 className="font-headline text-3xl font-bold">{artisan.name}</h1>
            <p className="text-lg text-primary font-medium mt-1">
              {artisan.craft}
            </p>
            <div className="flex items-center gap-2 mt-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{artisan.location}</span>
            </div>
            <Button className="w-full mt-6">
              <Mail className="mr-2 h-4 w-4" /> Contact Artisan
            </Button>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="prose prose-stone dark:prose-invert max-w-none bg-card p-6 rounded-lg shadow-sm">
            <h2 className="font-headline text-2xl font-semibold mb-4 border-b pb-2">
              Our Story
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              {artisan.story}
            </p>
          </div>

          <div className="mt-12">
            <h2 className="font-headline text-2xl font-semibold mb-6">
              Our Collection
            </h2>
            {artisanProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {artisanProducts.map((product, index) => (
                  <ProductCard 
                    key={product.id} 
                    product={product}
                    image={productImages[index]}
                   />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">
                No products listed yet. Check back soon!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

    