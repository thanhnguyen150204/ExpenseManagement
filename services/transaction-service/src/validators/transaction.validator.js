import Joi from "joi";

const createTransactionSchema = Joi.object({
  user_id: Joi.string().uuid().optional(),
  category_id: Joi.string().uuid().required(),
  type: Joi.string().valid("income", "expense").required(),
  amount: Joi.number().positive().precision(2).required(),
  currency: Joi.string().length(3).default("VND"),
  description: Joi.string().max(500).allow("", null).optional(),
  transaction_date: Joi.date().iso().required(),
  payment_method: Joi.string()
    .valid("cash", "card", "bank", "e_wallet")
    .default("cash"),
  note: Joi.string().max(1000).allow("", null).optional(),
});

const updateTransaction = Joi.object({
  category_id: Joi.string().uuid().optional(),
  type: Joi.string().valid("income", "expense").optional(),
  amount: Joi.number().positive().precision(2).optional(),
  currency: Joi.string().length(3).optional(),
  description: Joi.string().max(500).allow("", null).optional(),
  transaction_date: Joi.date().iso().optional(),
  payment_method: Joi.string()
    .valid("cash", "card", "bank", "e_wallet")
    .optional(),
  note: Joi.string().max(1000).allow("", null).optional(),
}).min(1);

export default { createTransactionSchema, updateTransaction };
