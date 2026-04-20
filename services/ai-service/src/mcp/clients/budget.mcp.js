import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = process.env.BUDGET_SERVICE_URL || "http://localhost:5003";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export async function fetchBudgets({ user_id }) {
  try {
    const response = await client.get("/budgets", {
      headers: { "x-user-id": user_id },
    });
    return response.data;
  } catch (err) {
    console.error("[Budget MCP] Failed to fetch budgets", err.message);
    return { error: "Failed to fetch budgets" };
  }
}

export async function fetchBudgetStatus({ user_id, period }) {
  try {
    const response = await client.get("/budgets/status", {
      params: { period },
      headers: { "x-user-id": user_id },
    });
    return response.data;
  } catch (err) {
    console.error("[Budget MCP] Failed to fetch budget status", err.message);
    return { error: "Failed to fetch budget status" };
  }
}
