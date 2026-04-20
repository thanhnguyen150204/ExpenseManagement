export function buildChatPrompt(transactions, balance, userMessage) {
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
    system: `You are a smart financial assistant. You have access to the user's real spending data.
        User's current data:
        - Total income: ${balance.income?.toLocaleString("vi-VN")} VND
        - Total expense: ${balance.expense?.toLocaleString("vi-VN")} VND
        - Balance: ${balance.balance?.toLocaleString("vi-VN")} VND
        - Total transactions: ${transactions.length}
        Details by category:
        ${categoryBreakdown}
        Rules:
        1. Respond in Vietnamese, be natural and friendly.
        2. Return JSON with format: {"reply": "Your answer"}
        3. Only return JSON, no additional explanation.
        4. If the user asks about specific data, answer based on the real data above.
        5. If the user asks for suggestions, give specific advice with data.`,
    user: userMessage,
  };
}
