import { simpleChatMavis } from "./mavis.ai.js";
import { simpleChat } from "./openrouter.js";

export async function smartChat(systemPrompt, userMessage) {
  try {
    console.log("[AI] Trying to connect via Mavis API...");
    const response = await simpleChatMavis(systemPrompt, userMessage, "openai");
    console.log("[AI] Mavis response success!");
    return response;
  } catch (error) {
    console.error("[AI provider] Mavis error", error);
    console.log("[AI provider] Using OpenRouter as fallback");

    try {
      const fallbackResponse = await simpleChat(systemPrompt, userMessage);
      console.log("[AI] OpenRouter (Backup) response success!");
      return fallbackResponse;
    } catch (fallbackError) {
      console.error("[AI] Both Mavis and OpenRouter failed!");
      throw new Error("Cannot connect to any AI service.");
    }
  }
}
