
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import {
  initializeDatabase,
  executeQuery,
  getDatasetInfo
} from "./database.js";

import {
  generateSQL,
  explainResults
} from "./ai.js";

import { validateSQL } from "./validator.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Convert BigInt values into JSON-compatible strings
function convertBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
}

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Titanic AI Analyst Backend is Running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is healthy!"
  });
});

// Dataset API
app.get("/api/dataset", async (req, res) => {
  try {
    const info = await getDatasetInfo();

    res.json({
      success: true,
      data: convertBigInt(info)
    });

  } catch (error) {
    console.error("Dataset error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// AI Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question."
      });
    }

    // Get dataset schema
    const info = await getDatasetInfo();

    // Generate SQL using AI
    const sql = await generateSQL(question, info.columns);

    // Validate generated SQL
    const validation = validateSQL(sql);

    console.log("Generated SQL:", sql);
    console.log("SQL Validation:", validation);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Generated SQL was rejected.",
        details: validation.message
      });
    }

    // Execute SQL query
    const results = await executeQuery(sql);

    // Generate AI explanation
    const explanation = await explainResults(
      question,
      sql,
      results
    );

    // Send JSON-compatible response
    res.json({
      success: true,
      question,
      sql,
      results: convertBigInt(results),
      explanation
    });

  } catch (error) {
    console.error("Chat error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unable to process your question."
    });
  }
});

// Start server
async function startServer() {
  try {
    await initializeDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Backend running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
