import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

export const mavisClient = new OpenAI({
  baseURL: "https://mavis.io.vn/v1",
  apiKey: process.env.MAVIS_API_KEY,
});

export const simpleChatMavis = async (
  systemPrompt,
  userMessage,
  provider = "openai",
) => {
  const model =
    provider === "anthropic"
      ? process.env.MAVIS_ANTHROPIC_MODEL
      : process.env.MAVIS_OPENAI_MODEL;

  const response = await mavisClient.chat.completions.create({
    model: model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    temperature: 0.8,
  });

  return response.choices[0].message.content;
};

export default { simpleChatMavis, mavisClient };
