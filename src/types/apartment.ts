export type City = "Mumbai" | "Bengaluru" | "Pune" | "Hyderabad" | "Delhi" | "Chennai" | "Noida" | "Gurgaon";

export type BHK = "1 RK" | "1 BHK" | "2 BHK" | "3 BHK" | "4 BHK";

export type Furnishing = "Unfurnished" | "Semi-Furnished" | "Fully Furnished";

export type PropertyType = "Apartment" | "Villa" | "Independent House" | "Studio" | "PG / Co-living";

export type SortOption = "best_match" | "lowest_rent" | "lowest_deposit";

export interface Apartment {
  id: string;
  title: string;
  locality: string;
  city: City;
  monthlyRent: number; // INR
  deposit: number; // INR
  bhk: BHK;
  furnishing: Furnishing;
  propertyType: PropertyType;
  sqft: number;
  floor: string; // e.g. "3rd of 8"
  amenities: string[];
  imageUrl: string;
  availableFrom: string; // ISO date string
  contactName: string;
  matchScore: number; // 0-100
  aiPros: string[];
  aiCons: string[];
  aiRedFlags: string[];
  isSaved: boolean;
}

export interface FilterState {
  city: City | "";
  minRent: number | "";
  maxRent: number | "";
  bhk: BHK | "";
  furnishing: Furnishing | "";
  propertyType: PropertyType | "";
}
