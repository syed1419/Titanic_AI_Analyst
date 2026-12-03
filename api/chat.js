
import {
  initializeDatabase,
  executeQuery,
  getDatasetInfo
} from "../backend/database.js";

import {
  generateSQL,
  explainResults
} from "../backend/ai.js";

import { validateSQL } from "../backend/validator.js";

let databaseReady;

async function ensureDatabase() {
  if (!databaseReady) {
    databaseReady = initializeDatabase().catch((error) => {
      databaseReady = null;
      throw error;
    });
  }

  await databaseReady;
}

function convertBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const { question } = req.body || {};

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question."
      });
    }

    await ensureDatabase();

    const info = await getDatasetInfo();

    const sql = await generateSQL(question, info.columns);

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

    const results = await executeQuery(sql);

    const explanation = await explainResults(
      question,
      sql,
      results
    );

    return res.status(200).json({
      success: true,
      question,
      sql,
      results: convertBigInt(results),
      explanation
    });

  } catch (error) {
    console.error("Chat API error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to process your question."
    });
  }
}
