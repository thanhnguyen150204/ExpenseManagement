import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import ROUTES from "./config/routes.js";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(morgan("dev"));
// app.use(express.json());

import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Access token is required",
    });
  }
  
  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.headers["x-user-id"] = decoded.userId;
  } catch (err) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Invalid or expired token",
    });
  }
  
  next();
};

ROUTES.forEach((route) => {
  const proxyOptions = {
    target: route.target,
    changeOrigin: true,
    pathRewrite: route.pathRewrite,

    onProxyReq: (proxyReq, req, res) => {
      console.log(
        `[Gateway] Req ${req.method} ${req.originalUrl} to ${route.target}`,
      );
    },

    onProxyRes: (proxyRes, req, res) => {
      console.log(`[Gateway] Res ${proxyRes.statusCode} ${req.originalUrl}`);
    },

    onError: (err, req, res) => {
      console.error(
        `[Gateway] Error proxying ${req.method} ${req.originalUrl}:`,
        err,
      );
      res.status(503).json({
        error: "Service Unavailable",
        message: `Cannot connect to ${route.path}`,
        target: route.target,
      });
    },
  };

  if (route.public === false) {
    app.use(route.path, authMiddleware, createProxyMiddleware(proxyOptions));
  } else {
    app.use(route.path, createProxyMiddleware(proxyOptions));
  }
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  ROUTES.forEach((route) => {
    const authStatus = route.public ? "Public" : "Protected";
    console.log(`${authStatus} ${route.path} to ${route.target}`);
  });
});
