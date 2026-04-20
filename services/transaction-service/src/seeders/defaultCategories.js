import Category from "../models/Category.js";

const defaults = [
  { name: "Food & Drink", type: "expense", icon: "🍔", color: "#FF6B6B" },
  { name: "Transport", type: "expense", icon: "🚗", color: "#4ECDC4" },
  { name: "Housing", type: "expense", icon: "🏠", color: "#45B7D1" },
  { name: "Entertainment", type: "expense", icon: "🎬", color: "#96CEB4" },
  { name: "Shopping", type: "expense", icon: "🛍️", color: "#FFEAA7" },
  { name: "Education", type: "expense", icon: "📚", color: "#DDA0DD" },
  { name: "Health", type: "expense", icon: "💊", color: "#98D8C8" },
  { name: "Salary", type: "income", icon: "💰", color: "#2ECC71" },
  { name: "Bonus", type: "income", icon: "🎁", color: "#F39C12" },
  { name: "Investment", type: "income", icon: "📈", color: "#3498DB" },
];
async function seedDefaultCategories() {
  try {
    const count = await Category.count({ where: { is_default: true } });
    if (count === 0) {
      await Category.bulkCreate(
        defaults.map((cat) => ({ ...cat, is_default: true })),
      );
      console.log("Seeded 10 default categories");
    } else {
      console.log(`Default categories already exist (${count} found)`);
    }
  } catch (err) {
    console.error("Seed error:", err);
  }
}

export default seedDefaultCategories;
