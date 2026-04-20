import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = process.env.TRANSACTION_SERVICE_URL || "http://localhost:5002";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "x-internal-secret": process.env.JWT_SECRET || "your-super-secret-jwt-key-change-this"
  }
});

export async function fetchTransactions(params) {
  try {
    const response = await client.get("/transactions", { params });
    return response.data.data.map((tx) => ({
      amount: tx.amount,
      type: tx.type,
      category: tx.category?.name,
      date: tx.transaction_date,
      description: tx.description,
    }));
  } catch (err) {
    console.error("fetchTransactions error:", err.message);
    throw err;
  }
}

export async function fetchBalance(params) {
  try {
    const response = await client.get("/transactions/balance", { params });
    return response.data.data;
  } catch (err) {
    console.error("fetchBalance error:", err.message);
    throw err;
  }
}

export async function fetchCategories() {
  try {
    const response = await client.get("/categories");
    return response.data.data.map((cat) => ({
      id: cat.id,
      name: cat.name,
      type: cat.type,
    }));
  } catch (err) {
    console.error("fetchCategories error:", err.message);
    throw err;
  }
}

