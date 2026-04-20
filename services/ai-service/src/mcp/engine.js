import { client as openrouterClient } from "../config/openrouter.js";
import { client as gptClient } from "../config/gpt-server.js";
import { availableTools, toolExecutors } from "./schema.js";

async function executeChatCompletion(messages) {
  try {
    console.log("[MCP Engine] Connecting via GPT with Tools...");
    const response = await gptClient.chat.completions.create({
      model: "gpt-5.4-nano",
      messages: messages,
      tools: availableTools,
      tool_choice: "auto",
      temperature: 0.7,
    });
    return response.choices[0].message;
  } catch (err) {
    console.error(
      `[MCP Engine] GPT failed: ${err.message}. Falling back to OpenRouter...`,
    );
  }

  try {
    console.log("[MCP Engine] Connecting via OpenRouter with Tools...");
    const response = await openrouterClient.chat.completions.create({
      model: process.env.OPENROUTER_MODEL,
      messages: messages,
      tools: availableTools,
      tool_choice: "auto",
      temperature: 0.7,
    });
    return response.choices[0].message;
  } catch (err) {
    console.error(`[MCP Engine] OpenRouter failed: ${err.message}.`);
    throw err;
  }
}

// Tool → Block mapping rules

function buildBlocksFromToolResults(toolResults) {
  const blocks = [];

  for (const { tool, result } of toolResults) {
    switch (tool) {
      case "get_transactions": {
        const txs = Array.isArray(result) ? result : result?.data || [];
        if (txs.length === 0) break;

        const sorted = [...txs].sort(
          (a, b) => (b.amount || 0) - (a.amount || 0),
        );

        if (sorted[0]) {
          const max = sorted[0];
          const avg = txs.reduce((s, t) => s + (t.amount || 0), 0) / txs.length;
          blocks.push({
            type: "highlight",
            data: {
              label:
                max.type === "income"
                  ? "Khoản thu lớn nhất"
                  : "Khoản chi lớn nhất",
              amount: Number(max.amount).toLocaleString("vi-VN") + "đ",
              date: formatDate(max.date),
              category: max.category || "Khác",
              description: max.description || "",
              percentOfAvg:
                avg > 0
                  ? Math.min(Math.round((max.amount / avg) * 100), 150)
                  : 50,
            },
          });
        }

        const income = txs
          .filter((t) => t.type === "income")
          .reduce((s, t) => s + (t.amount || 0), 0);
        const expense = txs
          .filter((t) => t.type === "expense")
          .reduce((s, t) => s + (t.amount || 0), 0);
        if (income > 0 || expense > 0) {
          blocks.push({
            type: "summary",
            data: {
              income:
                income > 0
                  ? Number(income).toLocaleString("vi-VN") + "đ"
                  : null,
              expense:
                expense > 0
                  ? Number(expense).toLocaleString("vi-VN") + "đ"
                  : null,
              balance: Number(income - expense).toLocaleString("vi-VN") + "đ",
            },
          });
        }

        if (sorted.length > 1) {
          blocks.push({
            type: "top_transactions",
            data: {
              items: sorted.slice(0, 5).map((t) => ({
                amount: Number(t.amount).toLocaleString("vi-VN") + "đ",
                date: formatDate(t.date),
                category: t.category || "Khác",
                type: t.type,
              })),
            },
          });
        }
        break;
      }

      case "get_balance": {
        const b = result || {};
        blocks.push({
          type: "summary",
          data: {
            income: b.total_income
              ? Number(b.total_income).toLocaleString("vi-VN") + "đ"
              : null,
            expense: b.total_expense
              ? Number(b.total_expense).toLocaleString("vi-VN") + "đ"
              : null,
            balance: b.balance
              ? Number(b.balance).toLocaleString("vi-VN") + "đ"
              : null,
          },
        });
        break;
      }

      case "get_budget_status": {
        const statuses = Array.isArray(result) ? result : result?.data || [];
        if (statuses.length > 0) {
          blocks.push({
            type: "budget_status",
            data: {
              items: statuses.map((s) => ({
                category: s.category || s.name || "Unknown",
                limit: s.limit
                  ? Number(s.limit).toLocaleString("vi-VN") + "đ"
                  : "-",
                spent: s.spent
                  ? Number(s.spent).toLocaleString("vi-VN") + "đ"
                  : "0đ",
                percent: s.percent || s.percentage || 0,
                status:
                  s.status ||
                  (s.percent > 100
                    ? "exceeded"
                    : s.percent > 80
                      ? "warning"
                      : "ok"),
              })),
            },
          });
        }
        break;
      }

      case "get_budgets": {
        const budgets = Array.isArray(result) ? result : result?.data || [];
        if (budgets.length > 0) {
          blocks.push({
            type: "budget_list",
            data: {
              items: budgets.map((b) => ({
                category: b.category || b.name || "Unknown",
                limit: b.limit
                  ? Number(b.limit).toLocaleString("vi-VN") + "đ"
                  : "-",
                period: b.period || "monthly",
              })),
            },
          });
        }
        break;
      }

      case "get_categories": {
        const cats = Array.isArray(result) ? result : result?.data || [];
        if (cats.length > 0) {
          blocks.push({
            type: "category_list",
            data: {
              items: cats.map((c) => ({
                name: c.name || "Unknown",
                type: c.type || "expense",
              })),
            },
          });
        }
        break;
      }
    }
  }

  return blocks;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return `${d.getDate()}/${d.getMonth() + 1}`;
  } catch {
    return dateStr;
  }
}

export async function chatWithTools(systemPrompt, userMessage) {
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage },
  ];

  const toolResults = [];

  while (true) {
    const responseMessage = await executeChatCompletion(messages);

    messages.push(responseMessage);
    if (!responseMessage.tool_calls) {
      return { text: responseMessage.content, blocks: [] };
    }

    for (const toolCall of responseMessage.tool_calls) {
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments);
      console.log(
        `[MCP Engine] LLM requested tool: ${functionName}`,
        functionArgs,
      );

      let functionResult;
      try {
        const executor = toolExecutors[functionName];
        if (executor) {
          const resultObj = await executor(functionArgs);
          functionResult = JSON.stringify(resultObj);
          toolResults.push({ tool: functionName, result: resultObj });
        } else {
          functionResult = JSON.stringify({ error: "Tool not found" });
        }
      } catch (err) {
        functionResult = JSON.stringify({ error: err.message });
      }

      messages.push({
        tool_call_id: toolCall.id,
        role: "tool",
        name: functionName,
        content: functionResult,
      });
    }
  }
}

/** Separate export for structured response */
export async function chatWithToolsStructured(systemPrompt, userMessage) {
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage },
  ];

  const toolResults = [];
  let finalText = "";

  while (true) {
    const responseMessage = await executeChatCompletion(messages);

    messages.push(responseMessage);
    if (!responseMessage.tool_calls) {
      finalText = responseMessage.content;
      break;
    }

    for (const toolCall of responseMessage.tool_calls) {
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments);

      let functionResult;
      try {
        const executor = toolExecutors[functionName];
        if (executor) {
          const resultObj = await executor(functionArgs);
          functionResult = JSON.stringify(resultObj);
          toolResults.push({ tool: functionName, result: resultObj });
        } else {
          functionResult = JSON.stringify({ error: "Tool not found" });
        }
      } catch (err) {
        functionResult = JSON.stringify({ error: err.message });
      }

      messages.push({
        tool_call_id: toolCall.id,
        role: "tool",
        name: functionName,
        content: functionResult,
      });
    }
  }

  // Build blocks from tool results
  const blocks = buildBlocksFromToolResults(toolResults);

  return {
    text: finalText,
    blocks,
    tools_used: toolResults.map((r) => r.tool),
  };
}
