import { chatWithTools } from "../mcp/engine.js";
import { smartChat } from "../config/ai-manager.js";
import { success, error } from "../utils/response.js";
import { buildCategorizePrompt } from "../prompts/categorize.js";
import { publishEvent } from "../kafka/producer.js";
export async function chatAI(req, res) {
  try {
    const { user_id, message } = req.body;
    const systemPrompt = `You are a smart financial assistant.
      Before answering the user, ALWAYS use the provided tools to fetch real data for the user_id "${user_id}" instead of guessing or hallucinating numbers.
      Rules:
      1. Provide a concise, easy-to-understand answer.
      2. Format the response to be highly readable on a mobile UI (use bullet points or line breaks where appropriate).
      3. If no data is available from the tools, clearly state that there is no data.
      4. IMPORTANT: Always respond in Vietnamese (for now).`;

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
    const start_date = `${year}-${String(month).padStart(2, "0")}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const end_date = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;

    const systemPrompt = `You are a financial data analyst. You MUST use tools to fetch all transactions and the balance for user_id "${user_id}" from ${start_date} to ${end_date}.

    CORE RULES:
    1. Language: Always provide the final values (summary, highlights, suggestions) in **Vietnamese**.
    2. Data-Driven: Base your comments on the fetched numbers. Mention specific categories.
    3. Output Format: Return ONLY a valid JSON object. No introductory or trailing text.
    4. Professionalism: Use natural, encouraging, and clear Vietnamese.

    REQUIRED JSON STRUCTURE:
    {
      "summary": "Full summary of the financial situation (Vietnamese, 1-2 sentences)",
      "highlights": [
        "Insight 1 (Vietnamese, e.g., 'Dining out accounts for 40% of your expenses')",
        "Insight 2 (Vietnamese)"
      ],
      "suggestions": [
        "Actionable tip 1 (Vietnamese)",
        "Actionable tip 2 (Vietnamese)"
      ]
    }`;

    const userMsg = `Please analyze my financial data for ${month}/${year}.`;
    const aiResponse = await chatWithTools(systemPrompt, userMsg);

    let parsed;
    try {
      parsed = JSON.parse(aiResponse);
    } catch (e) {
      parsed = { summary: aiResponse };
    }
    await publishEvent('ai.insight', {
      userId: user_id,
      month,
      year,
      summary: parsed.summary || 'Complete analyze AI',
      insightId: `${user_id}-${year}-${month}`,

    });
    return success(res, parsed);
  } catch (err) {
    console.error("analyze error:", err.message);
    return error(res, "Error analyze", 500);
  }
}

export async function predict(req, res) {
  try {
    const { user_id, months_history } = req.body;

    const now = new Date();
    const startD = new Date(
      now.getFullYear(),
      now.getMonth() - months_history,
      1,
    );
    const start_date = `${startD.getFullYear()}-${String(startD.getMonth() + 1).padStart(2, "0")}-01`;

    const lastDay = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();
    const end_date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${lastDay}`;

    const nextMonth =
      new Date(now.getFullYear(), now.getMonth() + 1, 1).getMonth() + 1;
    const nextYear = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1,
    ).getFullYear();

    const systemPrompt = `You are a financial forecaster. You MUST use tools to fetch the user's transactions and balances from ${start_date} to ${end_date} for user_id "${user_id}".
    After retrieving the history across these months, analyze the trend and predict their spending for the upcoming month: ${nextMonth}/${nextYear}.

    Rules:
    1. Respond in Vietnamese.
    2. Return ONLY JSON with format:
    {
      "predicted_expense": 0,
      "predicted_income": 0,
      "by_category": [{"category": "Name", "predicted": 0}],
      "note": "Brief explanation of the prediction"
    }
    3. Only return JSON, no additional explanation.
    4. Predict based on the trends found via your tool calls.`;

    const userMsg = `Predict spending for month ${nextMonth}/${nextYear} based on my recent history.`;
    const aiResponse = await chatWithTools(systemPrompt, userMsg);

    let parsed;
    try {
      parsed = JSON.parse(aiResponse);
    } catch (e) {
      parsed = { note: aiResponse };
    }

    return success(res, parsed);
  } catch (err) {
    console.error("predict error:", err.message);
    return error(res, "Error predict", 500);
  }
}
