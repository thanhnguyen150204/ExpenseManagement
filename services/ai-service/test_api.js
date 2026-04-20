import dotenv from "dotenv";
dotenv.config();
import { chat } from "./src/config/openrouter.js";

async function runTest() {
  console.log("Testing OpenRouter API connection...");
  try {
    const reply = await chat(
      "You are a helpful assistant.",
      "Hello, this is a test. Are you working? Reply in 1 sentence.",
    );
    console.log("\nSUCCESS! The LLM replied:");
    console.log(reply);
  } catch (err) {
    console.error("\nERROR: Failed to chat with LLM!");
    console.error(err.message);
    if (err.response) {
      console.error(err.response.data);
    }
  }
}

runTest();
