import { GoogleGenAI } from "@google/genai";
import { Message, AIMessage } from "../types";

// Helper to ensure we have a key or prompt for one
const getAIClient = async () => {
  let apiKey = process.env.API_KEY;
  
  // If no key in env, check if user has selected one via the specialized UI
  if (!apiKey && window.aistudio) {
     const hasKey = await window.aistudio.hasSelectedApiKey();
     if (!hasKey) {
        // This will open the dialog. In a real flow we might want to await the user's action or handle the UI state.
        // For this demo, we assume the user interacts with the dialog.
        try {
           await window.aistudio.openSelectKey();
        } catch (e) {
           console.error("Failed to select API key", e);
           return null;
        }
     }
     apiKey = process.env.API_KEY; // Should be populated now
  }
  
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

// Existing summarization
export const summarizeConversation = async (messages: Message[]): Promise<string> => {
  const ai = await getAIClient();
  if (!ai) return "AI service unavailable (Missing API Key).";
  
  if (messages.length === 0) return "No messages to summarize.";

  const conversationText = messages
    .filter(m => !m.isSystem && m.text)
    .map(m => `${m.senderName}: ${m.text}`)
    .join("\n");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize the following office chat conversation concisely in bullet points:\n\n${conversationText}`,
    });
    
    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Gemini summary error:", error);
    return "Failed to generate summary. Please try again later.";
  }
};

// --- NEW FEATURES ---

// Chatbot: Supports Flash Lite (Fast) and Pro (Smart)
export const chatWithAI = async (
  history: AIMessage[], 
  newMessage: string, 
  modelType: 'fast' | 'smart'
): Promise<string> => {
  const ai = await getAIClient();
  if (!ai) throw new Error("API Key required");

  // gemini-2.5-flash-lite for low latency
  // gemini-3-pro-preview for complex tasks
  const modelName = modelType === 'fast' ? 'gemini-2.5-flash-lite-latest' : 'gemini-3-pro-preview';

  try {
    // Convert generic history to API format if needed, or just send the prompt with context
    // Ideally use ai.chats.create for proper history management, but simple generateContent works for single turn or simple context
    const chat = ai.chats.create({
      model: modelName,
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("AI Chat Error", error);
    throw error;
  }
};

// Image Generation: Gemini 3 Pro Image Preview
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  const ai = await getAIClient();
  if (!ai) throw new Error("API Key required");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any, // Cast to any to allow the new ratios if type defs are strict
        }
      }
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image Gen Error", error);
    throw error;
  }
};

// Image Editing: Gemini 2.5 Flash Image
export const editImage = async (imageFile: File, prompt: string): Promise<string> => {
  const ai = await getAIClient();
  if (!ai) throw new Error("API Key required");

  // Convert File to Base64
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/png;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(imageFile);
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: imageFile.type,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No edited image returned");
  } catch (error) {
    console.error("Image Edit Error", error);
    throw error;
  }
};