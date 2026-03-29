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

export async function chatWithTools(systemPrompt, userMessage) {
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage },
  ];

  while (true) {
    const responseMessage = await executeChatCompletion(messages);

    messages.push(responseMessage);
    if (!responseMessage.tool_calls) {
      return responseMessage.content;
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
