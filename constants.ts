import { LocationOption } from './types';

export const LOCATION_LABELS: Record<LocationOption, string> = {
  [LocationOption.ITUZAINGO]: 'Ituzaingó (General)',
  [LocationOption.ITUZAINGO_NORTE]: 'Ituzaingó Norte',
  [LocationOption.ITUZAINGO_SUR]: 'Ituzaingó Sur',
  [LocationOption.PARQUE_LELOIR]: 'Parque Leloir',
  [LocationOption.VILLA_UDAONDO]: 'Villa Udaondo',
  [LocationOption.SAN_ANTONIO_DE_PADUA]: 'San Antonio de Padua',
  [LocationOption.MERLO]: 'Merlo',
  [LocationOption.CASTELAR]: 'Castelar'
};

// Maps internal ID to the search query keyword optimized for ZonaProp via Google
export const LOCATION_QUERIES: Record<LocationOption, string> = {
  [LocationOption.ITUZAINGO]: 'Ituzaingo',
  [LocationOption.ITUZAINGO_NORTE]: 'Ituzaingo Norte',
  [LocationOption.ITUZAINGO_SUR]: 'Ituzaingo Sur',
  [LocationOption.PARQUE_LELOIR]: 'Parque Leloir',
  [LocationOption.VILLA_UDAONDO]: 'Villa Udaondo',
  [LocationOption.SAN_ANTONIO_DE_PADUA]: 'San Antonio de Padua',
  [LocationOption.MERLO]: 'Merlo',
  [LocationOption.CASTELAR]: 'Castelar'
};

export const DEFAULT_MIN_PRICE = 100000;
export const FIXED_PRICE_GAP = 20000;
export const DEFAULT_MAX_PRICE = DEFAULT_MIN_PRICE + FIXED_PRICE_GAP;

// Dropdown configuration
export const PRICE_OPTIONS_MIN = 50000;
export const PRICE_OPTIONS_MAX = 200000;
export const PRICE_OPTIONS_STEP = 10000;
