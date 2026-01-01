
import { GoogleGenAI, Type } from "@google/genai";
import { LocationType, GameEvent, EducationalTip } from "../types";

// Always use named parameter and direct process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDisasterEvent = async (location: LocationType, day: number): Promise<GameEvent> => {
  const prompt = `Generate a realistic environmental disaster or challenge for an "Eco Hero" game set in the ${location}. 
  The current game day is ${day} (higher means harder). 
  Provide exactly 3 response options with costs and benefits.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                description: { type: Type.STRING },
                energyCost: { type: Type.NUMBER },
                fundsCost: { type: Type.NUMBER },
                rewardPoints: { type: Type.NUMBER },
                outcomeMessage: { type: Type.STRING },
                impact: {
                  type: Type.OBJECT,
                  properties: {
                    overall: { type: Type.NUMBER },
                    air: { type: Type.NUMBER },
                    water: { type: Type.NUMBER },
                    biodiversity: { type: Type.NUMBER }
                  }
                }
              },
              required: ["label", "description", "energyCost", "fundsCost", "rewardPoints", "outcomeMessage", "impact"]
            }
          }
        },
        required: ["title", "description", "options"]
      }
    }
  });

  // Use the .text property directly
  const eventData = JSON.parse(response.text);
  return {
    ...eventData,
    id: Math.random().toString(36).substr(2, 9),
    location
  };
};

export const generateEcoTip = async (lastAction: string): Promise<EducationalTip> => {
  const prompt = `Provide a short, engaging educational tip about the environment related to: ${lastAction}. 
  Include a title, the core fact, and a credible source or call to action.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          source: { type: Type.STRING }
        },
        required: ["title", "content", "source"]
      }
    }
  });

  // Use the .text property directly
  return JSON.parse(response.text);
};
