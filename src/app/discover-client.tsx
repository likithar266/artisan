
'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArtisanCard } from '@/components/artisan-card';
import { Search } from 'lucide-react';
import type { Artisan, ImagePlaceholder } from '@/lib/types';

type DiscoverClientProps = {
  artisans: Artisan[];
  craftTypes: string[];
  images: ImagePlaceholder[];
};

export default function DiscoverClient({
  artisans,
  craftTypes,
  images,
}: DiscoverClientProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCraft, setSelectedCraft] = useState('all');

  const filteredArtisans = useMemo(() => {
    return artisans.filter((artisan) => {
      const matchesSearch =
        artisan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artisan.craft.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artisan.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCraft =
        selectedCraft === 'all' || artisan.craft === selectedCraft;
      return matchesSearch && matchesCraft;
    });
  }, [artisans, searchTerm, selectedCraft]);

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by artisan, craft, or location..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          value={selectedCraft}
          onValueChange={(value) => setSelectedCraft(value)}
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by craft" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Crafts</SelectItem>
            {craftTypes.map((craft) => (
              <SelectItem key={craft} value={craft}>
                {craft}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredArtisans.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredArtisans.map((artisan) => (
            <ArtisanCard 
              key={artisan.id} 
              artisan={artisan} 
              image={images.find(img => img.id === artisan.profileImage)} 
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <h2 className="font-headline text-2xl font-semibold">No Artisans Found</h2>
          <p className="mt-2 text-muted-foreground">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}
    </div>
  );
}
