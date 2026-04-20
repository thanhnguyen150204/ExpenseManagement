export function buildAnalyzePrompt(transactions, balance, month, year) {
  const byCategory = {};
  for (const tx of transactions) {
    const catName = tx.category?.name || "Other";
    if (!byCategory[catName]) byCategory[catName] = 0;
    byCategory[catName] += parseFloat(tx.amount);
  }

  const categoryBreakdown = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, total]) => `- ${name}: ${total.toLocaleString("vi-VN")} VND`)
    .join("\n");

  return {
    system: `You are a professional and friendly personal finance analyst.
      Your mission is to analyze the user's financial data for the month of ${month}/${year} and provide deep, actionable insights.

      CORE RULES:
      1. Language: Always provide the final values (summary, highlights, suggestions) in **Vietnamese**.
      2. Data-Driven: Base your comments on the provided numbers. Mention specific categories.
      3. Output Format: Return ONLY a valid JSON object. No introductory or trailing text.
      4. Professionalism: Use natural, encouraging, and clear Vietnamese.

      REQUIRED JSON STRUCTURE:
      {
      "summary": "Full summary of the financial situation (Vietnamese, 1-2 sentences)",
      "highlights": [
          "Insight 1 (Vietnamese, e.g., 'Dining out accounts for 40% of your expenses')",
          "Insight 2 (Vietnamese)"
      ],
      "suggestions": [
          "Actionable tip 1 (Vietnamese, e.g., 'Cooking at home twice more per week could save 1M VND')",
          "Actionable tip 2 (Vietnamese)"
      ]
      }

      Ensure your recommendations are realistic and data-backed.`,
    user: `Please analyze my financial data for ${month}/${year}:

      OVERVIEW:
      - Total Income: ${balance.income?.toLocaleString("vi-VN")} VND
      - Total Expense: ${balance.expense?.toLocaleString("vi-VN")} VND
      - Net Balance: ${balance.balance?.toLocaleString("vi-VN")} VND

      SPENDING BY CATEGORY:
      ${categoryBreakdown}

      TOTAL TRANSACTIONS: ${transactions.length}

      Generate the JSON report now.`,
  };
}
