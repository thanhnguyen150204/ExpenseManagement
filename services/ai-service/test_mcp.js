import {
  fetchTransactions,
  fetchBalance,
} from "./src/mcp/clients/transaction.mcp.js";
import { toolExecutors } from "./src/mcp/schema.js";

async function runTest() {
  const userId = "550e8400-e29b-41d4-a716-446655440000";
  try {
    const txs = await fetchTransactions({ user_id: userId, limit: 2 });
    console.log("Result for fetchTransactions:", txs);

    const bal = await toolExecutors.get_balance({ user_id: userId });
    console.log("Result for get_balance:", bal);
  } catch (e) {
    console.error("Error:", e.message);
  }
}

runTest();
