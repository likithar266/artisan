
export type Product = {
    id: string;
    artisanId: string;
    name: string;
    description: string;
    price: number;
    images: string[];
    category: string;
    materials: string;
    techniques: string;
    inspiration: string;
    keyFeatures: string;
  };
  
  export type Artisan = {
    id: string;
    name: string;
    craft: string;
    location: string;
    story: string;
    profileImage: string;
    craftName: string;
    craftHeritage: string;
    craftProcess: string;
  };

  export type ImagePlaceholder = {
    id: string;
    description: string;
    imageUrl: string;
    imageHint: string;
  };
  
