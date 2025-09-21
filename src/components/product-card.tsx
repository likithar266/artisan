
import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { DeleteProductButton } from './delete-product-button';
import type { Product, ImagePlaceholder } from '@/lib/types';


type ProductCardProps = {
  product: Product;
  image?: ImagePlaceholder;
};

export function ProductCard({ product, image }: ProductCardProps) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 relative">
      <div className="absolute top-2 right-2 z-10">
        <DeleteProductButton productId={product.id} productName={product.name} />
      </div>
      <Link href={`/products/${product.id}`} className="block">
        <CardHeader className="p-0">
          <div className="relative aspect-video w-full">
            {image && (
              <Image
                src={image.imageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint={image.imageHint}
              />
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <h3 className="font-headline text-lg font-semibold truncate">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 h-10 overflow-hidden">
            {product.description}
          </p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <p className="text-lg font-semibold text-primary">
            ${Number(product.price).toFixed(2)}
          </p>
        </CardFooter>
      </Link>
    </Card>
  );
}
