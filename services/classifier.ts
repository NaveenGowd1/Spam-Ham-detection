import { GoogleGenAI, Type } from "@google/genai";
import { PredictionResult } from "../types";

/**
 * In a real production environment, this service would make an HTTP POST request
 * to your Python/FastAPI backend (e.g., https://api.your-backend.com/predict).
 * 
 * For this resume project demo running in the browser, we use Google Gemini
 * to simulate the ML model's behavior accurately.
 */

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please checks your environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const classifyMessage = async (text: string): Promise<PredictionResult> => {
  try {
    const ai = getClient();
    
    // We strictly define the output schema to match our Python backend's expected response
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Act as a strictly trained Naive Bayes Spam Classifier. 
        Analyze the following email/message text.
        Classify it as either "Spam" or "Ham" (Not Spam).
        Provide a confidence score between 0.0 and 1.0 based on typical spam keywords (e.g., "free", "winner", "urgent", "click here").
        Provide a brief technical explanation of why (e.g., "Contains high frequency of urgency keywords").
        
        Text to analyze: "${text}"
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING, enum: ["Spam", "Ham"] },
            confidence: { type: Type.NUMBER },
            explanation: { type: Type.STRING }
          },
          required: ["label", "confidence", "explanation"]
        }
      }
    });

    const jsonResponse = JSON.parse(response.text || "{}");
    
    return {
      label: jsonResponse.label,
      confidence: jsonResponse.confidence,
      explanation: jsonResponse.explanation,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error("Classification error:", error);
    // Fallback if API fails (simulates server error)
    throw new Error("Failed to connect to classification service.");
  }
};