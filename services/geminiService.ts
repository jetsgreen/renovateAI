
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini SDK
// Note: API Key must be set in environment variables as process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to convert a File object to a Base64 string
 */
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && reader.result.includes(',')) {
        const base64String = reader.result as string;
        // Remove data url prefix (e.g. "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          },
        });
      } else {
        reject(new Error("Invalid file format"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Generates a remodeled image based on a base image, optional materials, and a text prompt.
 */
export const generateRemodel = async (
  baseImage: File,
  materials: File[],
  prompt: string,
  aspectRatio: string = "1:1"
): Promise<string> => {
  try {
    // Correct model for image editing/generation based on guidelines
    const model = "gemini-2.5-flash-image"; 

    const imageParts: any[] = [];

    // 1. Process base image
    const baseImagePart = await fileToGenerativePart(baseImage);
    imageParts.push(baseImagePart);

    // 2. Process material images
    for (const mat of materials) {
      const matPart = await fileToGenerativePart(mat);
      imageParts.push(matPart);
    }

    // 3. Add prompt
    imageParts.push({ text: `Edit the first image provided. ${prompt}. Maintain the structural integrity of the room but apply the style and materials described.` });

    // 4. Call Gemini
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: imageParts
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any
        }
      }
    });

    // 5. Extract Image
    // The response candidates content parts will contain the generated image
    if (response.candidates && response.candidates.length > 0 && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }

    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

/**
 * Enhances a short user prompt into a detailed descriptive prompt for image generation.
 */
export const optimizePrompt = async (currentPrompt: string): Promise<string> => {
  if (!currentPrompt.trim()) return "";
  
  try {
    // Fixed: Updated to 'gemini-3-flash-preview' for basic text tasks per guidelines
    const model = "gemini-3-flash-preview";
    const response = await ai.models.generateContent({
      model: model,
      contents: `You are an expert interior design AI. Rewrite the following short prompt into a detailed, descriptive prompt suitable for an AI image generator (like Gemini or Stable Diffusion). 
      Focus on lighting, textures, material details, and specific design styles. 
      Keep it under 60 words. 
      Do not add conversational text, just output the optimized prompt.
      
      Original Prompt: "${currentPrompt}"`,
    });
    
    return response.text?.trim() || currentPrompt;
  } catch (error) {
    console.error("Prompt optimization error:", error);
    return currentPrompt;
  }
};
