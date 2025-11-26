import React, { useMemo } from 'react';
import { LocationOption, SearchFilters } from '../types';
import { LOCATION_LABELS, PRICE_OPTIONS_MIN, PRICE_OPTIONS_MAX, PRICE_OPTIONS_STEP, FIXED_PRICE_GAP } from '../constants';

interface FilterBarProps {
  filters: SearchFilters;
  onFilterChange: (newFilters: SearchFilters) => void;
  onSearch: () => void;
  isLoading: boolean;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  onSearch,
  isLoading
}) => {
  
  const handleLocationChange = (value: string) => {
    onFilterChange({
      ...filters,
      location: value
    });
  };

  const handleMinPriceChange = (value: string) => {
    const minPrice = parseInt(value);
    onFilterChange({
      ...filters,
      minPrice: minPrice,
      maxPrice: minPrice + FIXED_PRICE_GAP
    });
  };

  const priceOptions = useMemo(() => {
    const options = [];
    for (let price = PRICE_OPTIONS_MIN; price <= PRICE_OPTIONS_MAX; price += PRICE_OPTIONS_STEP) {
      options.push(price);
    }
    return options;
  }, []);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
        
        {/* Location Select - Takes up more space */}
        <div className="col-span-1 md:col-span-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">Zona / Barrio</label>
          <div className="relative">
            <select
              value={filters.location}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="block w-full pl-3 pr-10 py-3 text-base border border-gray-300 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm rounded-lg appearance-none bg-gray-50 transition-colors hover:bg-white"
            >
              {Object.entries(LOCATION_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Min Price Select */}
        <div className="col-span-1 md:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">Precio Desde (USD)</label>
          <div className="relative">
            <select
              value={filters.minPrice}
              onChange={(e) => handleMinPriceChange(e.target.value)}
              className="block w-full pl-3 pr-10 py-3 text-base border border-gray-300 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm rounded-lg appearance-none bg-gray-50 transition-colors hover:bg-white font-mono"
            >
              {priceOptions.map((price) => (
                <option key={price} value={price}>
                  $ {price.toLocaleString('es-AR')}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Max Price Display (Read Only) */}
        <div className="col-span-1 md:col-span-2 flex flex-col justify-center pb-3">
           <span className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Hasta</span>
           <span className="text-lg font-medium text-gray-900 font-mono">
             $ {filters.maxPrice.toLocaleString('es-AR')}
           </span>
        </div>

        {/* Search Button */}
        <div className="col-span-1 md:col-span-2">
           <button
              onClick={onSearch}
              disabled={isLoading}
              className={`
                w-full px-4 py-3 rounded-lg text-white font-semibold shadow-lg transition-all duration-200 flex items-center justify-center gap-2
                ${isLoading
                  ? 'bg-gray-400 cursor-not-allowed opacity-75' 
                  : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 hover:shadow-brand-500/30 transform hover:-translate-y-0.5'
                }
              `}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                  Buscar
                </>
              )}
            </button>
        </div>

      </div>

      <div className="mt-4 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
         <p className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full inline-flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
            El rango se ajusta automáticamente (+${FIXED_PRICE_GAP.toLocaleString()}) para optimizar resultados.
         </p>
      </div>
    </div>
  );
};
