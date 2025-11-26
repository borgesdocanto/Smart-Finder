import React from 'react';
import { PropertyGroup } from '../types';

interface PropertyCardProps {
  group: PropertyGroup;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ group }) => {
  const listings = group.listings || [];
  const isDuplicate = listings.length > 1;

  const getSafeUrl = (url: string) => {
    if (!url) return '#';
    // Remove query params that might track search history/context if needed, 
    // but usually just ensuring https is enough.
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col h-full transition-all duration-200 hover:shadow-md ${isDuplicate ? 'border-indigo-100 ring-1 ring-indigo-50' : 'border-gray-100'}`}>
      
      {/* Header & IA Analysis Summary */}
      <div className="p-5 bg-gray-50/50 border-b border-gray-100 flex-grow">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-bold text-gray-800 leading-tight">
            {group.addressOrTitle}
          </h3>
          <span className="bg-brand-100 text-brand-700 text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ml-2">
            ~{group.averagePrice}
          </span>
        </div>

        {/* AI Analysis Summary */}
        <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100 mb-2">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-4 h-4 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-xs font-bold text-brand-700 uppercase tracking-wide">Análisis IA</span>
             <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
              group.confidenceScore === 'Alta' ? 'bg-green-50 border-green-200 text-green-700' :
              group.confidenceScore === 'Media' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
              'bg-gray-50 border-gray-200 text-gray-600'
            }`}>
              Confianza {group.confidenceScore}
            </span>
          </div>
          <p className="text-sm text-gray-600 italic leading-snug">
            "{group.reasoning}"
          </p>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-white border-t border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
              <tr>
                <th className="px-4 py-3 w-1/2">Publicación / Inmobiliaria</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {listings.map((listing, idx) => {
                const safeUrl = getSafeUrl(listing.url);
                return (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-gray-900 font-medium line-clamp-1" title={listing.title}>
                          {listing.title}
                        </span>
                        <span className="text-xs text-gray-500">
                          {listing.sourceOrAgent || 'ZonaProp'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-gray-700 whitespace-nowrap">
                      {listing.price}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <a 
                        href={safeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center p-2 text-brand-600 hover:text-brand-800 hover:bg-brand-50 rounded-full transition-colors"
                        title="Ver anuncio en ZonaProp"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {isDuplicate && (
          <div className="bg-indigo-50 px-4 py-2 border-t border-indigo-100">
            <p className="text-xs text-indigo-700 text-center font-medium">
              Agrupados {listings.length} avisos similares
            </p>
          </div>
        )}
      </div>
    </div>
  );
};