import { error } from "../utils/response.js";

function validate(schema) {
  return (req, res, next) => {
    const { error: validationError } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (validationError) {
      const messages = validationError.details.map((d) => d.message);
      console.error("Validation Error:", messages);
      return error(res, messages.join("; "), 422);
    }

    next();
  };
}

export default validate;
