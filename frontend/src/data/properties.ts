export type PropertyType = "Flat" | "Plot" | "Farmhouse" | "Home" | "Commercial";
export type ListingType = "Rent" | "Sale";

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number; // monthly if Rent
  type: PropertyType;
  listing: ListingType;
  location: string;
  city: string;
  area: number;
  bedrooms: number;
  bathrooms: number;
  image: string;
  images: string[];
  rating: number;
  featured?: boolean;
}

export const propertyTypes: PropertyType[] = ["Flat", "Plot", "Farmhouse", "Home", "Commercial"];
