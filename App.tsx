import React, { useState, useCallback } from 'react';
import { FilterBar } from './components/FilterBar';
import { PropertyCard } from './components/PropertyCard';
import { PropertyGroup, SearchFilters, LocationOption } from './types';
import { LOCATION_QUERIES, DEFAULT_MIN_PRICE, DEFAULT_MAX_PRICE } from './constants';
import { searchAndGroupProperties } from './services/geminiService';

const App: React.FC = () => {
  const [filters, setFilters] = useState<SearchFilters>({
    location: LocationOption.ITUZAINGO,
    minPrice: DEFAULT_MIN_PRICE,
    maxPrice: DEFAULT_MAX_PRICE,
  });

  const [propertyGroups, setPropertyGroups] = useState<PropertyGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setPropertyGroups([]);

    try {
      const locationQuery = LOCATION_QUERIES[filters.location as LocationOption] || filters.location;
      
      const groups = await searchAndGroupProperties(
        locationQuery,
        filters.minPrice,
        filters.maxPrice
      );

      setPropertyGroups(groups);
      
      if (groups.length === 0) {
        setError("No se encontraron propiedades con esos criterios. Intenta mover el rango de precios levemente.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Ocurrió un error al buscar propiedades. Es posible que la búsqueda haya demorado demasiado, intenta con un rango más específico.");
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-500 rounded-lg p-1.5">
               <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
               </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              ZonaProp <span className="text-brand-600">Smart Finder</span>
            </h1>
          </div>
          <div className="text-xs text-gray-500 hidden sm:block">
            Potenciado por Gemini 3 Pro Thinking
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro */}
        <div className="mb-8 text-center md:text-left">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Encuentra y agrupa duplicados inteligentemente</h2>
          <p className="text-gray-600 max-w-3xl">
            Utilizamos Inteligencia Artificial para buscar en <strong>ZonaProp</strong> y detectar anuncios repetidos de la misma propiedad publicados por diferentes agencias.
          </p>
        </div>

        {/* Filters */}
        <FilterBar 
          filters={filters} 
          onFilterChange={setFilters} 
          onSearch={handleSearch}
          isLoading={isLoading}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
             <div className="relative">
                <div className="w-16 h-16 border-4 border-brand-200 border-solid rounded-full animate-spin"></div>
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-brand-600 border-t-transparent border-solid rounded-full animate-spin"></div>
             </div>
             <p className="mt-6 text-gray-600 font-medium animate-pulse">Pensando y agrupando resultados...</p>
             <p className="text-sm text-gray-400 mt-2">Esto puede tomar unos segundos debido al análisis profundo.</p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center text-red-700 mb-8">
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {/* Empty State (Initial) */}
        {!isLoading && !error && propertyGroups.length === 0 && (
           <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
              <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <p className="mt-2 font-medium">Configura los filtros y presiona buscar</p>
           </div>
        )}

        {/* Results Grid */}
        {!isLoading && propertyGroups.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {propertyGroups.map((group) => (
              <PropertyCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
