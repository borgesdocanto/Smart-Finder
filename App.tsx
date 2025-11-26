import React, { useState, useCallback, useEffect } from 'react';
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
  
  // Loading state Logic
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setElapsedTime(0);
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      setElapsedTime(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const getLoadingStatus = (seconds: number) => {
    if (seconds < 3) return { text: "Conectando con el motor de IA...", percent: 5, step: 1 };
    if (seconds < 10) return { text: "Escaneando ZonaProp con Google Search...", percent: 25, step: 2 };
    if (seconds < 30) return { text: "Analizando duplicados (Thinking Mode)...", percent: 60, step: 3 };
    if (seconds < 45) return { text: "Estructurando y verificando precios...", percent: 85, step: 4 };
    return { text: "Finalizando resultados...", percent: 95, step: 5 };
  };

  const status = getLoadingStatus(elapsedTime);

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
        setError("No se encontraron propiedades con esos criterios exactos. Intenta con otra zona.");
      }
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || JSON.stringify(err);
      
      if (errorMessage.includes("API_KEY")) {
        setError("Error de configuración: No se detectó la API KEY. Si estás en Vercel, asegúrate de agregar la variable de entorno 'API_KEY'.");
      } else if (errorMessage.includes("SAFETY")) {
        setError("La búsqueda fue bloqueada por filtros de seguridad. Intenta términos más generales.");
      } else {
        setError("La búsqueda demoró demasiado o ocurrió un error de red. Por favor intenta nuevamente.");
      }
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

        {/* Loading State with Detailed Feedback */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm mx-auto max-w-2xl">
             
             {/* Timer */}
             <div className="text-4xl font-mono font-bold text-brand-600 mb-4 tabular-nums">
                00:{elapsedTime.toString().padStart(2, '0')}
             </div>

             {/* Spinner & Icons */}
             <div className="relative mb-6">
                <div className="w-16 h-16 border-4 border-gray-100 border-solid rounded-full"></div>
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-brand-500 border-t-transparent border-solid rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-gray-300">
                   <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                   </svg>
                </div>
             </div>

             {/* Status Text */}
             <h3 className="text-lg font-semibold text-gray-800 mb-1 animate-pulse">
                {status.text}
             </h3>
             <p className="text-sm text-gray-500 mb-6">Tiempo estimado: 30 a 60 segundos</p>

             {/* Progress Bar */}
             <div className="w-64 md:w-96 bg-gray-100 rounded-full h-2 mb-2 overflow-hidden">
                <div 
                  className="bg-brand-500 h-2 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${status.percent}%` }}
                ></div>
             </div>
             
             {/* Stages Indicators */}
             <div className="flex gap-2 mt-4">
                {[1, 2, 3, 4, 5].map((step) => (
                  <div 
                    key={step} 
                    className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                      step <= status.step ? 'bg-brand-500' : 'bg-gray-200'
                    }`}
                  />
                ))}
             </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex flex-col items-center text-center text-red-800 mb-8">
            <svg className="w-10 h-10 text-red-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="font-bold text-lg mb-1">Algo salió mal</p>
            <p className="text-sm opacity-90">{error}</p>
          </div>
        )}

        {/* Empty State (Initial) */}
        {!isLoading && !error && propertyGroups.length === 0 && (
           <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="text-lg font-medium text-gray-500">Listo para buscar</h3>
              <p className="text-sm mt-1">Configura el filtro de zona y precio para comenzar.</p>
           </div>
        )}

        {/* Results Grid */}
        {!isLoading && propertyGroups.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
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