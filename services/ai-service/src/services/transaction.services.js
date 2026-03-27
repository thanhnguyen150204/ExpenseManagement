import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = process.env.TRANSACTION_SERVICE_URL || "http://localhost:5002";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export async function getTransactions(params = {}) {
  const response = await client.get("/transactions", { params });
  return response.data;
}

export async function getBalance(params = {}) {
  const response = await client.get("/transactions/balance", { params });
  return response.data;
}

export async function getCategories() {
  const response = await client.get("/categories");
  return response.data;
}

export default { getTransactions, getBalance, getCategories };
