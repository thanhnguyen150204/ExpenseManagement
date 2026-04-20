import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import healthRoutes from "./routes/health.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import historyRoutes from "./routes/history.routes.js";
import connectDB from "./config/db.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.use("/", healthRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ai/history", historyRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not Found" });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, error: "Internal Server Error" });
});

// Connect DB then start server
connectDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Service is running on port ${PORT}`);
  });
});
