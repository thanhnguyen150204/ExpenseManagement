import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import healthRoutes from "./routes/health.routes.js";
import sequelize from "./config/database.js";
import seedDefaultCategories from "./seeders/defaultCategories.js";
import categoryRoutes from "./routes/category.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import errorHandler from "./middlewares/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.use("/", healthRoutes);
app.use("/categories", categoryRoutes);
app.use("/transactions", transactionRoutes);

// Error handler (must be before 404)
app.use(errorHandler);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not Found" });
});

async function start() {
  try {
    await sequelize.authenticate();
    console.log("Database connection has been established successfully");

    await sequelize.sync({ alter: false });
    console.log("Database synced (tables created)");

    await seedDefaultCategories();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Transaction service is running on PORT: ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to the database:", error);
    process.exit(1);
  }
}

start();
