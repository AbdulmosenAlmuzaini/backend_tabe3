
import { GoogleGenAI, Type } from "@google/genai";
import { AiExtractionResult } from '../types';

// Initialize Gemini following the guidelines
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });

export const extractDocumentDetails = async (fileBase64: string, mimeType: string): Promise<AiExtractionResult> => {
  try {
    // Using gemini-3-flash-preview for better extraction performance as per guidelines
    const model = 'gemini-3-flash-preview';

    const prompt = `
      You are an expert document assistant for Saudi business documents.
      Analyze the attached image/document. 
      Extract the following fields if they exist:
      1. Document Title in Arabic (e.g., سجل تجاري, رخصة بلدية, شهادة تأمين). If the document is in English, translate the document type to Arabic.
      2. Start Date (Hijri or Gregorian). Convert to YYYY-MM-DD Gregorian format if possible.
      3. End Date (Hijri or Gregorian). Convert to YYYY-MM-DD Gregorian format if possible.
      
      If you cannot find a date, return null for that field.
    `;

    // Correcting usage of ai.models.generateContent following guidelines
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: fileBase64,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            startDate: { type: Type.STRING },
            endDate: { type: Type.STRING },
          },
        },
      },
    });

    // Extract text output from response.text property
    const text = response.text;
    if (!text) return {};

    return JSON.parse(text) as AiExtractionResult;

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};
