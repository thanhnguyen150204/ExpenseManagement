import {
  fetchTransactions,
  fetchBalance,
  fetchCategories,
} from "./clients/transaction.mcp.js";
import { fetchBudgets, fetchBudgetStatus } from "./clients/budget.mcp.js";

export const availableTools = [
  // transaction
  {
    type: "function",
    function: {
      name: "get_transactions",
      description:
        "Retrieve a list of user transactions (incomes, expenses). Use this tool when you need to know the detailed history of what, where, and when the user spent money.",
      parameters: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "The UUID of the user" },
          type: {
            type: "string",
            enum: ["income", "expense"],
            description: "Transaction type filter",
          },
          start_date: {
            type: "string",
            description: "Start date filter in YYYY-MM-DD format",
          },
          end_date: {
            type: "string",
            description: "End date filter in YYYY-MM-DD format",
          },
          limit: {
            type: "number",
            description: "Maximum number of records to return",
            default: 50,
          },
        },
        required: ["user_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_balance",
      description:
        "Retrieve the total income, total expense, and current balance of the user within a specific date range. Use this tool to answer questions about 'totals', 'balance', or 'savings'.",
      parameters: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "The UUID of the user" },
          start_date: {
            type: "string",
            description: "Start date filter in YYYY-MM-DD format",
          },
          end_date: {
            type: "string",
            description: "End date filter in YYYY-MM-DD format",
          },
        },
        required: ["user_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_categories",
      description:
        "Retrieve all available spending/income categories. Use this tool when you need to know valid category names, classify a transaction, or provide category-specific advice.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },

  // budget
  {
    type: "function",
    function: {
      name: "get_budgets",
      description:
        "Retrieve the user's budget list (spending limits per category/period). Use this when the user asks about their budget settings, limits, or how much they have allocated.",
      parameters: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "The UUID of the user" },
        },
        required: ["user_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_budget_status",
      description:
        "Retrieve the user's budget status — how much they have spent vs the limit, percentage used, and whether they are on track, warning, or exceeded. Use this for questions about budget alerts or overspending.",
      parameters: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "The UUID of the user" },
          period: {
            type: "string",
            enum: ["weekly", "monthly", "yearly"],
            description: "Filter by period (optional)",
          },
        },
        required: ["user_id"],
      },
    },
  },
];

export const toolExecutors = {
  get_transactions: async (args) => {
    return await fetchTransactions(args);
  },
  get_balance: async (args) => {
    return await fetchBalance(args);
  },
  get_categories: async () => {
    return await fetchCategories();
  },
  get_budgets: async (args) => {
    return await fetchBudgets(args);
  },
  get_budget_status: async (args) => {
    return await fetchBudgetStatus(args);
  },
};
