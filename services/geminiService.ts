
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { InnovationResult } from "../types";

export const fetchInnovations = async (lat: number, lng: number, century: string): Promise<InnovationResult> => {
  const prompt = `Find 3-5 major technological or scientific innovations that occurred in or were developed by people from the region around coordinates (${lat}, ${lng}) during the ${century}.
  
  CRITICAL INSTRUCTIONS:
  1. GEOGRAPHIC DIVERSITY: Ensure the innovations are spread across different cities, provinces, or states within the target country. Do NOT show multiple innovations from the same city or narrow region. For large countries like the USA, China, or Russia, pick innovations from vastly different parts of the country.
  2. VERIFIED LINKS ONLY: Use your search tool to find real, active, and accessible educational URLs. Prioritize YouTube videos, Museum archives (e.g., Smithsonian), or kid-friendly encyclopedias. If a specific, verified URL cannot be found, leave the sourceUrl field as an empty string (""). Never hallucinate a URL.
  3. Aim for a mix of world-changing inventions and fascinating scientific discoveries.
  4. The content is for kids ages 8-14: keep the tone educational, clear, and inspiring.
  
  For EACH innovation, provide:
     - headline: A catchy, short title.
     - location: Specific city/region and country.
     - year: The approximate year or date range.
     - inventedBy: The name of the specific inventor, team, or organization responsible. Be historically accurate.
     - category: (e.g., Space, Medicine, Transportation, Communication).
     - story: 3-4 simple sentences explaining how it happened.
     - impact: How it changed the world.
     - funFact: A surprising, cool detail.
     - relatedInnovations: 2-3 other things this helped lead to.
     - sourceUrl: A direct, verified URL to a kid-safe educational resource. Leave empty if unverified.
  
  Output JSON format:
  {
    "country": "General Country Name",
    "century": "${century}",
    "innovations": [
      {
        "headline": "...",
        "location": "...",
        "year": "...",
        "inventedBy": "...",
        "category": "...",
        "story": "...",
        "impact": "...",
        "funFact": "...",
        "relatedInnovations": ["...", "..."],
        "sourceUrl": "..."
      }
    ]
  }`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            country: { type: Type.STRING },
            century: { type: Type.STRING },
            innovations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  location: { type: Type.STRING },
                  year: { type: Type.STRING },
                  inventedBy: { type: Type.STRING },
                  category: { type: Type.STRING },
                  story: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  funFact: { type: Type.STRING },
                  relatedInnovations: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sourceUrl: { type: Type.STRING }
                },
                required: ["headline", "location", "year", "inventedBy", "category", "story", "impact", "funFact", "relatedInnovations", "sourceUrl"]
              }
            }
          },
          required: ["country", "century", "innovations"]
        }
      },
    });

    let jsonString = response.text || "{}";
    jsonString = jsonString.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
    
    const firstBrace = jsonString.indexOf('{');
    const lastBrace = jsonString.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
        jsonString = jsonString.substring(firstBrace, lastBrace + 1);
    }

    const data = JSON.parse(jsonString) as InnovationResult;
    return data;
    
  } catch (error) {
    console.error("Error fetching innovations:", error);
    return {
      country: "Unknown",
      century: century,
      innovations: [
        {
          headline: "Discovery in Progress",
          location: "Regional Archive",
          year: century,
          inventedBy: "History Explorers",
          category: "History",
          story: "We're currently digging through the digital archives to find the most amazing breakthroughs from this area. Sometimes history takes a moment to load!",
          impact: "Knowledge is the first step to progress.",
          funFact: "Did you know that many inventions were made by accident?",
          relatedInnovations: ["The Internet", "Modern Science"],
          sourceUrl: ""
        }
      ]
    };
  }
};
