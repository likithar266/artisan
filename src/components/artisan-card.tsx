
import Link from 'next/link';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { MapPin, Sparkles } from 'lucide-react';
import { DeleteArtisanButton } from './delete-artisan-button';
import type { Artisan, ImagePlaceholder } from '@/lib/types';


type ArtisanCardProps = {
  artisan: Artisan;
  image?: ImagePlaceholder;
};

export function ArtisanCard({ artisan, image }: ArtisanCardProps) {
  return (
    <Card className="group h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 relative">
      <div className="absolute top-2 right-2 z-10">
        <DeleteArtisanButton artisanId={artisan.id} artisanName={artisan.name} />
      </div>
      <Link href={`/artisans/${artisan.id}`} className="block">
        <CardHeader className="p-0">
          <div className="relative aspect-square w-full">
            {image && (
              <Image
                src={image.imageUrl}
                alt={artisan.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint={image.imageHint}
              />
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <h3 className="font-headline text-xl font-semibold">{artisan.name}</h3>
          <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-accent" />
            <span>{artisan.craft}</span>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{artisan.location}</span>
          </div>
        </CardFooter>
      </Link>
    </Card>
  );
}
