import OpenAi from "openai";
import dotenv from "dotenv";

dotenv.config();

export const client = new OpenAi({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function simpleChat(systemPrompt, userMessage) {
  const response = await client.chat.completions.create({
    model: process.env.OPENROUTER_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    temperature: 0.7,
  });

  return response.choices[0].message.content;
}

export default { simpleChat };
