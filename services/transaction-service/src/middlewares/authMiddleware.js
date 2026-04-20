import jwt from "jsonwebtoken";
import { error } from "../utils/response.js";

export const authMiddleware = (req, res, next) => {
  try {
    const internalSecret = req.headers["x-internal-secret"];
    if (internalSecret && internalSecret === process.env.JWT_SECRET) {
      req.userId = req.query.user_id || req.body.user_id;
      if (!req.userId) {
        return error(res, "Missing user_id for internal call", 400);
      }
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return error(res, "Unauthorized", 401);
    }
    const token = authHeader.split(" ")[1];
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decodedToken.userId;
    next();
  } catch (err) {
    return error(res, "Unauthorized", 401);
  }
};
