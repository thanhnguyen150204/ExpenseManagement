import db from "../models/index.js";
const { Transaction, Category } = db;
import { success, error } from "../utils/response.js";

async function getById(req, res) {
  try {
    const tx = await Transaction.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name", "icon", "color", "type"],
        },
      ],
    });

    if (!tx) return error(res, "Transaction not found", 404);
    return success(res, tx);
  } catch (err) {
    console.error("Error in getById: ", err);
    return error(res, 500, "Internal server error", err);
  }
}

async function getAll(req, res) {
  try {
    const transactions = await Transaction.findAll({
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name", "icon", "color", "type"],
        },
      ],
      order: [
        ["transaction_date", "DESC"],
        ["created_at", "DESC"],
      ],
    });
    return success(res, transactions);
  } catch (err) {
    console.error("getAll error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

async function create(req, res) {
  try {
    const category = await Category.findByPk(req.body.category_id);
    if (!category) {
      return error(res, "Category not found", 404);
    }
    const tx = await Transaction.create(req.body);
    const result = await Transaction.findByPk(tx.id, {
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name", "icon", "color", "type"],
        },
      ],
    });
    return success(res, result, 201);
  } catch (err) {
    console.error("create error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

async function update(req, res) {
  try {
    const tx = await Transaction.findByPk(req.params.id);
    if (!tx) return error(res, "Transaction not found", 404);
    if (req.body.category_id) {
      const category = await Category.findByPk(req.body.category_id);
      if (!category) return error(res, "Category not found", 404);
    }
    await tx.update(req.body);
    const result = await Transaction.findByPk(tx.id, {
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name", "icon", "color", "type"],
        },
      ],
    });
    return success(res, result);
  } catch (err) {
    console.error("update error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

async function remove(req, res) {
  try {
    const tx = await Transaction.findByPk(req.params.id);
    if (!tx) return error(res, "Transaction not found", 404);
    await tx.destroy();
    return success(res, { message: "Transaction deleted" });
  } catch (err) {
    console.error("delete error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

export default { getById, getAll, create, update, remove };
