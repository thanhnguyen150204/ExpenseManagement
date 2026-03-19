import Joi from "joi";

export const chatSchema = Joi.object({
  user_id: Joi.string().uuid().required(),
  message: Joi.string().min(2).max(1000).required(),
});

export const categorizeSchema = Joi.object({
  description: Joi.string().min(2).max(500).required(),
});

export const analyzeSchema = Joi.object({
  user_id: Joi.string().uuid().required(),
  month: Joi.number().integer().min(1).max(12).required(),
  year: Joi.number().integer().min(2020).max(2030).required(),
});
