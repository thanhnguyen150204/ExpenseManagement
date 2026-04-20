import Category from "../models/Category.js";
import { success, error } from "../utils/response.js";

async function getAll(req, res) {
  try {
    const where = {};
    if (req.query.type) where.type = req.query.type;

    const categories = await Category.findAll({
      where,
      order: [["name", "ASC"]],
    });

    return success(res, categories);
  } catch (err) {
    console.error("Error fetching categories:", err);
    return error(res, "Failed to fetch categories", 500);
  }
}

async function getById(req, res) {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return error(res, "Category not found", 404);
    return success(res, category);
  } catch (err) {
    console.error("getById category error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

async function create(req, res) {
  try {
    const category = await Category.create({
      ...req.body,
      is_default: false,
    });

    return success(res, category, 201);
  } catch (err) {
    console.error("create category error:", err);
    return error(res, "Failed to create category");
  }
}

async function update(req, res) {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return error(res, "Category not found", 404);
    }
    if (category.is_default) {
      return error(res, "Cannot update default categories", 403);
    }
    await category.update(req.body);
    return success(res, category);
  } catch (err) {
    console.error("update category error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

async function remove(req, res) {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return error(res, "Category not found", 404);
    }
    if (category.is_default) {
      return error(res, "Cannot delete default categories", 403);
    }
    await category.destroy();
    return success(res, { message: "Category deleted" });
  } catch (err) {
    console.error("delete category error:", err);
    return error(res, "Internal Server Error", 500);
  }
}

export default { getAll, getById, create, update, remove };
