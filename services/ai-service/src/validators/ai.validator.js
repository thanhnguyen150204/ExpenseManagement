import Joi from "joi";

export const chatSchema = Joi.object({
  user_id: Joi.string().uuid().required(),
  message: Joi.string().min(2).max(1000).required(),
});
