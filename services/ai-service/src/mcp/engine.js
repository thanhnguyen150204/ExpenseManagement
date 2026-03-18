import { client } from "../config/openrouter.js";
import { availableTools, toolExecutors } from "./schema.js";

export async function chatWithTools(systemPrompt, userMessage) {
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage },
  ];

  while (true) {
    const response = await client.chat.completions.create({
      model: process.env.OPENROUTER_MODEL,
      messages: messages,
      tools: availableTools,
      tool_choice: "auto",
      temperature: 0.7,
    });
    const responseMessage = response.choices[0].message;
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
