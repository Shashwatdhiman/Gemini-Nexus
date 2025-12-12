import { GoogleGenAI, type Chat, type GenerateContentResponse } from "@google/genai";
import { GeminiModel } from "../types";

export class GeminiService {
  private ai: GoogleGenAI | null = null;
  private chat: Chat | null = null;
  private model: string | null = null;

  initialize(apiKey: string, model: GeminiModel) {
    this.ai = new GoogleGenAI({ apiKey });
    this.model = model;
    
    // Initialize a chat session immediately
    this.chat = this.ai.chats.create({
      model: model,
      config: {
        systemInstruction: "You are Gemini Nexus, an advanced AI assistant. You are helpful, precise, and creative. You format your responses with clear Markdown.",
      },
    });
  }

  async sendMessage(message: string): Promise<string> {
    if (!this.chat) {
      throw new Error("Chat session not initialized. Please provide credentials.");
    }

    try {
      const response: GenerateContentResponse = await this.chat.sendMessage({
        message: message,
      });

      return response.text || "No response generated.";
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      throw new Error(error.message || "Failed to communicate with Gemini.");
    }
  }

  async *sendMessageStream(message: string): AsyncGenerator<string> {
    if (!this.chat) {
      throw new Error("Chat session not initialized. Please provide credentials.");
    }

    try {
      const result = await this.chat.sendMessageStream({ message });
      for await (const chunk of result) {
         const response = chunk as GenerateContentResponse;
         if (response.text) {
             yield response.text;
         }
      }
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      throw new Error(error.message || "Failed to communicate with Gemini.");
    }
  }

  reset() {
    if (this.ai && this.model) {
      this.chat = this.ai.chats.create({
        model: this.model,
         config: {
          systemInstruction: "You are Gemini Nexus, an advanced AI assistant. You are helpful, precise, and creative.",
        },
      });
    }
  }
}

export const geminiService = new GeminiService();