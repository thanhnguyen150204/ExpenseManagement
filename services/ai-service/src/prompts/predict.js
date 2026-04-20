export function buildPredictPrompt(monthlyData, nextMonth, nextYear) {
  const history = monthlyData.map(
    (m) =>
      `- Month ${m.month}/${m.year}: Income ${m.income.toLocaleString("vi-VN")} | Expense ${m.expense.toLocaleString("vi-VN")}`,
  );

  return {
    system: `You are a financial forecaster. Based on the user's spending history, predict their spending for the next month.
    Rules:
    1. Respond in Vietnamese.
    2. Return JSON with format:
    {
    "predicted_expense": 0,
    "predicted_income": 0,
    "by_category": [{"category": "Ten", "predicted": 0}],
    "note": "Brief explanation of the prediction"
    }
    3. Only return JSON, no additional explanation.
    4. Predict based on the trend of previous months.`,
    user: `Predict spending for month ${nextMonth}/${nextYear} based on the following history:
    ${history}`,
  };
}
