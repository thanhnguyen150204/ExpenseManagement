import Joi from "joi";

const createCategory = Joi.object({
  name: Joi.string().max(100).required(),
  icon: Joi.string().max(50).optional(),
  color: Joi.string()
    .pattern(/^#[0-9A-Fa-f]{6}$/)
    .optional()
    .messages({
      "string.pattern.base": "color must be a valid hex (e.g. #FF6B6B)",
    }),
  type: Joi.string().valid("income", "expense").required(),
});

const updateCategory = Joi.object({
  name: Joi.string().max(100).optional(),
  icon: Joi.string().max(50).optional(),
  color: Joi.string()
    .pattern(/^#[0-9A-Fa-f]{6}$/)
    .optional()
    .messages({
      "string.pattern.base": "color must be a valid hex (e.g. #FF6B6B)",
    }),
  type: Joi.string().valid("income", "expense").optional(),
}).min(1);

export default { createCategory, updateCategory };
