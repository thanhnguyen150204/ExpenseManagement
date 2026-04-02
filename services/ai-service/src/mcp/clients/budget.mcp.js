import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = process.env.BUDGET_SERVICE_URL;
const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export async function fetchBudgets(params) {
  try {
    const response = await client.get("/budgets", { params });
    return response.data;
  } catch (err) {
    console.error("[Budget MCP] Failed to fetch budgets", err.message);
    return { error: "Failed to fetch budgets" };
  }
}

export async function fetchBudgetStatus(params) {
  try {
    const response = await client.get("/budgets/status", { params });
    return response.data;
  } catch (err) {
    console.error("[Budget MCP] Failed to fetch budget status", err.message);
    return { error: "Failed to fetch budget status" };
  }
}
