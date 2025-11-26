import { GoogleGenAI, Type } from "@google/genai";
import { PropertyGroup } from "../types";

const getGeminiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Searches for properties and analyzes duplicates using Gemini 3 Pro with Thinking Mode.
 */
export const searchAndGroupProperties = async (
  location: string,
  minPrice: number,
  maxPrice: number
): Promise<PropertyGroup[]> => {
  const ai = getGeminiClient();

  // We use gemini-3-pro-preview because we need strong reasoning to identify duplicates (Thinking Mode)
  // and we need the googleSearch tool to find the live data.
  const modelId = "gemini-3-pro-preview";

  const prompt = `
    Actúa como un experto inmobiliario inteligente en Argentina, especializado en ZonaProp.
    
    OBJETIVO:
    Buscar propiedades en venta en "${location}" dentro del rango EXACTO de ${minPrice} a ${maxPrice} USD.
    Debes identificar y agrupar anuncios DUPLICADOS (misma casa/depto publicada por distintas inmobiliarias).

    INSTRUCCIONES DE BÚSQUEDA (Google Search):
    1. Usa el operador de rango numérico ".." para precios.
    2. Usa 'site:zonaprop.com.ar'.
    3. Query sugerida: 'site:zonaprop.com.ar venta inmuebles ${location} ${minPrice}..${maxPrice} USD'.
    4. Ignora resultados de alquiler.

    REGLAS CRÍTICAS DE URLs (ENLACES):
    1. NECESITO EL LINK AL ANUNCIO (PERMALINK), NO A LA LISTA DE BÚSQUEDA.
    2. UN ENLACE VÁLIDO TIENE ESTE FORMATO:
       - SI: zonaprop.com.ar/propiedades/clasificado/...
       - SI: zonaprop.com.ar/propiedades/...
       - SI: zonaprop.com.ar/inmuebles/...
    3. ENLACES PROHIBIDOS (NO LOS INCLUYAS BAJO NINGUNA CIRCUNSTANCIA):
       - NO: zonaprop.com.ar/venta-ituzaingo-q-ituzaingo.html
       - NO: Cualquier enlace que contenga "-q-" (es una query de búsqueda).
       - NO: Cualquier enlace que contenga "pag-" (es una página de resultados).
    4. Si encuentras una propiedad pero no puedes extraer el enlace limpio al anuncio individual, descártala.

    ANÁLISIS INTELIGENTE (THINKING):
    - Agrupa por dirección similar, precio similar (pueden variar un poco) y características (m2, ambientes).
    - Genera un resumen MUY CONCISO (máximo 20 palabras) en el campo "reasoning" explicando la agrupación.

    SALIDA JSON:
    Devuelve un objeto JSON con la propiedad "groups".
    Cada grupo tiene:
    - "id": string único.
    - "addressOrTitle": Título corto o dirección de la propiedad.
    - "averagePrice": Precio promedio (string formateado).
    - "confidenceScore": "Alta" | "Media" | "Baja".
    - "reasoning": Resumen MUY BREVE de por qué se agruparon (ej: "Misma dirección y fotos, difieren en 2k USD").
    - "listings": Array de objetos con:
        - "title": Título del anuncio.
        - "url": URL REAL Y LIMPIA (ver reglas arriba).
        - "price": Precio del anuncio.
        - "sourceOrAgent": Inmobiliaria.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        // Enable Thinking Mode for better duplicate detection logic
        thinkingConfig: {
          thinkingBudget: 32768, 
        },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            groups: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  addressOrTitle: { type: Type.STRING },
                  averagePrice: { type: Type.STRING },
                  confidenceScore: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                  listings: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        url: { type: Type.STRING },
                        price: { type: Type.STRING },
                        sourceOrAgent: { type: Type.STRING },
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
    });

    const text = response.text;
    if (!text) return [];

    let data;
    try {
      const cleanedText = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');
      data = JSON.parse(cleanedText);
    } catch (e) {
      console.warn("Could not parse JSON response directly, returning empty results.", e);
      return [];
    }

    if (!data || !data.groups || !Array.isArray(data.groups)) {
      return [];
    }

    // Extra check to remove groups with bad URLs on client side just in case
    const validGroups = data.groups.map((group: any) => ({
      ...group,
      listings: (Array.isArray(group.listings) ? group.listings : []).filter((l: any) => 
        l.url && !l.url.includes('-q-') && !l.url.includes('pag-')
      )
    })).filter((group: any) => group.listings.length > 0);

    return validGroups;

  } catch (error) {
    console.error("Error fetching/analyzing properties:", error);
    throw error;
  }
};