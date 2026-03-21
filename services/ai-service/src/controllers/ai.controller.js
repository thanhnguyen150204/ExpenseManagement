import { chatWithTools } from "../mcp/engine.js";
import { smartChat } from "../config/ai_manager.js";
import { success, error } from "../utils/response.js";
import { buildAnalyzePrompt } from "../prompts/analyze.js";
import { buildCategorizePrompt } from "../prompts/categorize.js";
import transactionService from "../services/transaction.services.js";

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
    return error(res, "Error AI chat", 500);
  }
}

export async function categorize(req, res) {
  try {
    const { description } = req.body;
    const prompt = buildCategorizePrompt(description);

    const aiResponse = await smartChat(prompt.system, prompt.user);
    const parsed = JSON.parse(aiResponse);

    return success(res, {
      suggested_category: parsed.category,
      display_category: parsed.display_category,
      confidence: parsed.confidence,
    });
  } catch (err) {
    console.error("categorize error:", err.message);
    if (err instanceof SyntaxError) {
      return error(res, "AI returned invalid format, please try again", 502);
    }
    return error(res, "Internal Server Error", 500);
  }
}

export async function analyze(req, res) {
  try {
    const { user_id, month, year } = req.body;

    const transactionsData = await transactionService.getTransactions({
      user_id,
      month,
      year,
      limit: 100,
    });

    const balanceData = await transactionService.getBalance({
      user_id,
      month,
      year,
    });

    const prompt = buildAnalyzePrompt(
      transactionsData.data,
      balanceData.data,
      month,
      year,
    );

    const aiResponse = await smartChat(prompt.system, prompt.user);
    const parsed = JSON.parse(aiResponse);

    return success(res, parsed);
  } catch (err) {
    console.error("analyze error:", err.message);
    if (err instanceof SyntaxError) {
      return error(res, "AI returned invalid format", 502);
    }
    return error(res, "Error analyze", 500);
  }
}

export async function predict(req, res) {
  try {
    const { user_id, month, year } = req.body;

    const balanceData = await transactionService.getBalance({
      user_id,
      month,
      year,
    });

    const systemPrompt = `You are a financial forecaster. Predict the user's future spending for ${month}/${year} based on their current balance: ${JSON.stringify(balanceData.data)}. 
    Return ONLY a JSON: {"predicted_expense": number, "predicted_income": number, "note": "Vietnamese explanation"}`;

    const aiResponse = await smartChat(
      systemPrompt,
      "Predict my budget for the next month.",
    );
    const parsed = JSON.parse(aiResponse);

    return success(res, parsed);
  } catch (err) {
    console.error("predict error:", err.message);
    return error(res, "Error predict", 500);
  }
}
