
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCaption = async (title: string, platform: string, brandTone: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a compelling social media caption and 5 trending hashtags for a post titled "${title}". 
                Platform: ${platform}. Tone: ${brandTone}. 
                Format the response as a JSON object with "caption" and "hashtags" (array of strings) keys.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption: { type: Type.STRING },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      caption: "Our latest update is here! Check it out and let us know what you think in the comments.",
      hashtags: ["#update", "#trending", "#socialmedia"]
    };
  }
};

/**
 * Parses contract text and extracts a structured list of deliverables.
 */
export const analyzeContract = async (contractText: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional legal project manager. Analyze the following contract text and extract a list of specific Scope of Work (SOW) deliverables or project tasks mentioned. 
                Focus on services like: social media management, website design, graphic design, and web development.
                
                Contract Text:
                "${contractText}"
                
                Format the response as a JSON object with an "extractedDeliverables" array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            extractedDeliverables: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return parsed.extractedDeliverables as string[];
  } catch (error) {
    console.error("Gemini Contract Error:", error);
    return ["Standard Agency Services", "Account Management"];
  }
};

export const analyzeContentStrategy = async (posts: any[]) => {
  try {
    const context = posts.map(p => `Title: ${p.title}, Platform: ${p.platform}, Engagement: ${p.analytics?.likes || 0} likes`).join('\n');
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on the following post data, provide a short 2-sentence summary of the current content strategy success and one tip for improvement: \n\n${context}`,
    });
    return response.text;
  } catch (error) {
    return "Keep posting consistent, high-quality content to grow your audience.";
  }
};
