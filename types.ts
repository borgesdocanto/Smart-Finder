export interface Listing {
  title: string;
  url: string;
  price: string;
  sourceOrAgent?: string;
}

export interface PropertyGroup {
  id: string;
  addressOrTitle: string;
  averagePrice: string;
  confidenceScore: string; // "Alta", "Media", "Baja"
  reasoning: string;
  listings: Listing[];
}

export interface SearchFilters {
  location: string;
  minPrice: number;
  maxPrice: number;
}

export enum LocationOption {
  ITUZAINGO = 'ituzaingo',
  ITUZAINGO_NORTE = 'ituzaingo-norte',
  ITUZAINGO_SUR = 'ituzaingo-sur',
  PARQUE_LELOIR = 'parque-leloir',
  VILLA_UDAONDO = 'villa-udaondo',
  SAN_ANTONIO_DE_PADUA = 'san-antonio-de-padua',
  MERLO = 'merlo',
  CASTELAR = 'castelar'
}