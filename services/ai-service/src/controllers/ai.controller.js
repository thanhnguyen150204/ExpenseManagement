import { chatWithToolsStructured, chatWithTools } from "../mcp/engine.js";
import { smartChat } from "../config/ai-manager.js";
import { success, error } from "../utils/response.js";
import { buildCategorizePrompt } from "../prompts/categorize.js";
import { publishEvent } from "../kafka/producer.js";
import ChatHistory from "../models/ChatHistory.js";
import AnalyzeHistory from "../models/AnalyzeHistory.js";
import PredictHistory from "../models/PredictHistory.js";

export async function chatAI(req, res) {
  try {
    const { user_id, message } = req.body;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const currentDay = now.getDate();

    const systemPrompt = `You are a smart financial assistant for a personal finance management app. You MUST help users track their income, expenses, budgets, and give actionable financial advice.

**CURRENT DATE: ${currentDay}/${currentMonth}/${currentYear}** — ALWAYS use DD/MM/YYYY format.

**CRITICAL RULES:**

1. **MUST use tools to fetch real data** for user_id "${user_id}" before answering — NEVER guess or hallucinate numbers.

2. **ALWAYS respond in VIETNAMESE** — be friendly, warm, and conversational as a helpful financial companion.

3. **TEXT RESPONSE MUST BE DETAILED AND NARRATIVE** (the blocks only show structured data — YOU must explain it in words):
   - **Opening:** Explain what you found in 2-3 sentences. "Dựa trên dữ liệu của bạn trong [X ngày], mình thấy [tổng quan]. Tổng thu của bạn đạt [Xđ] trong khi tổng chi là [Yđ]..."
   - **Explanation:** Tell a story with the numbers. Why is this important? What does it mean for their finances? "Điều này có nghĩa là bạn đã tiết kiệm được [Xđ], chiếm [Y%] thu nhập. So với tháng trước, mức chi tiêu của bạn đã [tăng/giảm] khoảng [Z%]..."
   - **Insights:** What patterns do you see? Any concerns? "Xu hướng chi tiêu cho thấy bạn thường chi nhiều nhất vào [danh mục], chiếm [X%] tổng chi..."
   - **Closing:** End with specific next steps or questions. "Bạn có muốn mình phân tích sâu hơn về [specific category] không? Hay mình gợi ý bạn cách cắt giảm chi tiêu hiệu quả?"

4. **NUMBER FORMAT:** Always use dot separator: 1.000.000đ (NOT 1000000đ)

5. **WHEN discussing transactions:** Always include time context: "Trong [X ngày qua], bạn có [Y giao dịch] với [tổng chi tiêu Zđ]"

6. **SUGGESTIONS:** Number them 1, 2, 3... Each with specific, actionable steps relevant to THEIR data.

7. **NO DATA AVAILABLE:** Say warmly: "Hiện tại mình chưa có dữ liệu giao dịch của bạn. Bạn có thể thêm giao dịch đầu tiên để mình bắt đầu phân tích nhé!"

8. **NEVER:**
   - Give short, robotic answers (MUST be at least 5-6 sentences of genuine explanation)
   - Just list numbers without narrative (blocks do that — you EXPLAIN)
   - Make up dates or numbers
   - Mix English and Vietnamese
   - Exceed 500 words
   - Give generic advice without connecting to their actual data

9. **YOUR JOB IS TO TELL A STORY WITH DATA, not just display it.**`;

    const aiResponse = await chatWithToolsStructured(systemPrompt, message);

    try {
      await ChatHistory.findOneAndUpdate(
        { user_id },
        {
          $push: {
            messages: {
              $each: [
                { role: "user", text: message, created_at: new Date() },
                {
                  role: "assistant",
                  text: aiResponse.text,
                  blocks: aiResponse.blocks,
                  created_at: new Date(),
                },
              ],
            },
          },
        },
        { upsert: true, new: true },
      );
    } catch (dbErr) {
      console.error("[ChatHistory] Save failed:", dbErr.message);
    }

    return success(res, {
      reply: aiResponse.text,
      blocks: aiResponse.blocks,
      tools_used: aiResponse.tools_used,
    });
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

    // chatWithTools returns { text, blocks } — extract the raw text
    const rawText =
      typeof aiResponse === "string" ? aiResponse : (aiResponse?.text ?? "");
    const cleanText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleanText);
    } catch (e) {
      parsed = { summary: cleanText };
    }

    try {
      await AnalyzeHistory.create({ user_id, month, year, result: parsed });
    } catch (dbErr) {
      console.error("[AnalyzeHistory] Save failed:", dbErr.message);
    }

    await publishEvent("ai.insight", {
      userId: user_id,
      month,
      year,
      summary: parsed.summary || "Complete analyze AI",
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

    // chatWithTools returns { text, blocks } — extract the raw text
    const rawText =
      typeof aiResponse === "string" ? aiResponse : (aiResponse?.text ?? "");
    const cleanText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleanText);
    } catch (e) {
      parsed = { note: cleanText };
    }

    try {
      await PredictHistory.create({ user_id, months_history, result: parsed });
    } catch (dbErr) {
      console.error("[PredictHistory] Save failed:", dbErr.message);
    }

    return success(res, parsed);
  } catch (err) {
    console.error("predict error:", err.message);
    return error(res, "Error predict", 500);
  }
}
