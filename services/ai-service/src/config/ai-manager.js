import { simpleChat } from "./openrouter.js";
import { simpleChatGPT } from "./gpt-server.js";

export async function smartChat(systemPrompt, userMessage) {
  try {
    const response = await simpleChatGPT(systemPrompt, userMessage);
    console.log("[AI GPT] response success!");
    return response;
  } catch (error) {
    console.error("[AI GPT] failed!");
    try {
      const fallbackResponse = await simpleChat(systemPrompt, userMessage);
      console.log("[AI OpenRouter] response success!");
      return fallbackResponse;
    } catch (fallbackError) {
      console.error("[AI OpenRouter] failed!");
      throw new Error("Cannot connect to AI service.");
    }
  }
}
