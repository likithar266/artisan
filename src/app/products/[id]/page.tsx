import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getProduct, getArtisan, getImage } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';

type ProductPageProps = {
  params: {
    id: string;
  };
};

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProduct(params.id);

  if (!product) {
    notFound();
  }
  
  const productImage = await getImage(product.images[0]);
  const artisan = await getArtisan(product.artisanId);


  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-lg">
            {productImage && (
              <Image
                src={productImage.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                data-ai-hint={productImage.imageHint}
              />
            )}
          </div>
        </div>
        <div>
          <h1 className="font-headline text-4xl font-bold">{product.name}</h1>
          {artisan && (
             <Link href={`/artisans/${artisan.id}`} className="inline-block">
                <p className="text-lg text-primary font-medium mt-2 hover:underline">
                    By {artisan.name}
                </p>
            </Link>
          )}
          <p className="text-3xl font-semibold text-foreground mt-4">
            ${Number(product.price).toFixed(2)}
          </p>
          <div className="prose prose-stone dark:prose-invert max-w-none mt-6">
            <h2 className="font-headline text-2xl font-semibold mb-4 border-b pb-2">
              Product Description
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              {product.description}
            </p>
          </div>
          <Button className="w-full mt-8 text-lg py-6">
            <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}

    