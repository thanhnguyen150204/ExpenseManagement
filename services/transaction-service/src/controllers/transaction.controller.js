import db from "../models/index.js";
import { Op } from "sequelize";
const { sequelize, Transaction, Category } = db;
import { success, error, paginated } from "../utils/response.js";
import { publishEvent } from "../kafka/producer.js";
// GET /transactions/:id
async function getById(req, res) {
  try {
    const tx = await Transaction.findOne({
      where: { id: req.params.id, user_id: req.userId },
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
    console.error("getById error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

// GET /transactions?type=&category_id=&start_date=&end_date=&limit=&offset=
async function getAll(req, res) {
  try {
    const {
      type,
      category_id,
      start_date,
      end_date,
      search,
      limit = 20,
      offset = 0,
    } = req.query;
    const user_id = req.userId;
    const where = {};
    if (type) where.type = type;
    if (category_id) where.category_id = category_id;
    if (user_id) where.user_id = user_id;
    if (search) where.description = { [Op.like]: `%${search}%` };
    if (start_date || end_date) {
      where.transaction_date = {};
      if (start_date) where.transaction_date[Op.gte] = start_date;
      if (end_date) where.transaction_date[Op.lte] = end_date;
    }
    const { count, rows } = await Transaction.findAndCountAll({
      where,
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
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
    });
    return paginated(
      res,
      rows,
      count,
      parseInt(limit, 10),
      parseInt(offset, 10),
    );
  } catch (err) {
    console.error("getAll error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

async function getBalance(req, res) {
  try {
    const { start_date, end_date, category_id } = req.query;
    const user_id = req.userId || req.query.user_id;
    const [result] = await sequelize.query(
      `
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
      FROM transactions
      WHERE 1=1
        ${user_id ? `AND user_id = :user_id` : ""}
        ${category_id ? `AND category_id = :category_id` : ""}
        ${start_date ? `AND transaction_date >= :start_date` : ""}
        ${end_date ? `AND transaction_date <= :end_date` : ""}
    `,
      {
        replacements: { user_id, start_date, end_date, category_id },
        type: sequelize.QueryTypes.SELECT,
      },
    );
    const income = parseFloat(result.income);
    const expense = parseFloat(result.expense);
    return success(res, {
      income,
      expense,
      balance: income - expense,
    });
  } catch (err) {
    console.error("getBalance error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

// POST /transactions
async function create(req, res) {
  try {
    if (req.body.category_id) {
      const category = await Category.findByPk(req.body.category_id);
      if (!category) return error(res, "Category not found", 404);
    }
    const transactionData = { ...req.body, user_id: req.userId };
    const tx = await Transaction.create(transactionData);
    await publishEvent("transaction.created", {
      userId: req.userId,
      transactionId: tx.id,
      amount: tx.amount,
      type: tx.type,
      category_id: tx.category_id,
      transaction_date: tx.transaction_date,
    });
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

// PUT /transactions/:id
async function update(req, res) {
  try {
    const tx = await Transaction.findOne({
      where: { id: req.params.id, user_id: req.userId },
    });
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

// DELETE /transactions/:id
async function remove(req, res) {
  try {
    const tx = await Transaction.findOne({
      where: { id: req.params.id, user_id: req.userId },
    });
    if (!tx) return error(res, "Transaction not found", 404);
    await tx.destroy();
    return success(res, { message: "Transaction deleted" });
  } catch (err) {
    console.error("delete error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

export default { getById, getAll, getBalance, create, update, remove };
