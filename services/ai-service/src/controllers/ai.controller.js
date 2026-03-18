import { chatWithTools } from "../mcp/engine.js";
import { success, error } from "../utils/response.js";

export async function chat(req, res) {
  try {
    const { user_id, message } = req.body;
    const systemPrompt = `You are a smart financial assistant.
      Before answering the user, ALWAYS use the provided tools to fetch real data for the user_id "${user_id}" instead of guessing or hallucinating numbers.
      Rules:
        1. Provide a concise, easy-to-understand answer.
        2. Format the response to be highly readable on a mobile UI (use bullet points or line breaks where appropriate).
        3. If no data is available from the tools, clearly state that there is no data.
        4. IMPORTANT: Always respond in Vietnamese (for now), but be ready to adapt to other system languages in the future.`;
    const aiResponse = await chatWithTools(systemPrompt, message);
    return success(res, { reply: aiResponse });
  } catch (err) {
    console.error("AI chat error:", err.message);
    return error(res, "Loi he thong AI, vui long thu lai", 500);
  }
}
