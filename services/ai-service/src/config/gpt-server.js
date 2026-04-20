import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

export const client = new OpenAI({
  apiKey: process.env.OPEN_API_KEY,
});

export async function simpleChatGPT(systemPrompt, userMessage) {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-nano",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    temperature: 0.7,
  });
  return response.choices[0].message.content;
}

export default { simpleChatGPT };
