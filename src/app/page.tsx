import DiscoverClient from './discover-client';
import { getArtisans, getImages } from '@/app/actions';

export default async function Home() {
  const artisans = await getArtisans();
  const images = await getImages();
  const craftTypes = [...new Set(artisans.map((a) => a.craft))];

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <div className="mb-8 text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          Discover Authentic Craftsmanship
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Explore a vibrant marketplace of unique, handcrafted goods from local artisans.
        </p>
      </div>
      <DiscoverClient artisans={artisans} craftTypes={craftTypes} images={images} />
    </div>
  );
}

    