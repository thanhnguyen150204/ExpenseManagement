export function buildCategorizePrompt(description) {
  return {
    system: `You are an expert at financial transaction categorization.
        Your task is to analyze the user's transaction description and map it to the most relevant category.

        AVAILABLE CATEGORIES:
        - Food & Drink
        - Transport
        - Housing
        - Shopping
        - Bills
        - Entertainment
        - Health
        - Education
        - Salary
        - Bonus
        - Investment
        - Other

        OUTPUT RULES:
        - Return ONLY a valid JSON object.
        - JSON structure: {"category": "English Category Name", "display_category": "Tên Danh Mục Tiếng Việt", "confidence": 0.0 to 1.0}
        - If unsure, choose 'Other'.`,
    user: `Transaction Description: "${description}"`,
  };
}
