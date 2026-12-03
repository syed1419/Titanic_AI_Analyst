
import { DuckDBInstance } from "@duckdb/node-api";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let connection;

export async function initializeDatabase() {
  const csvPath = path.join(__dirname, "Titanic-Dataset.csv");

  if (!fs.existsSync(csvPath)) {
    throw new Error("Titanic-Dataset.csv not found in backend folder.");
  }

  const instance = await DuckDBInstance.create(":memory:");
  connection = await instance.connect();

  const safePath = csvPath.replace(/\\/g, "/").replace(/'/g, "''");

  await connection.run(`
    CREATE TABLE titanic AS
    SELECT *
    FROM read_csv_auto('${safePath}', header=true, normalize_names=true)
  `);

  console.log("Titanic dataset loaded successfully!");
}

export async function executeQuery(sql) {
  if (!connection) {
    throw new Error("Database is not initialized.");
  }

  const reader = await connection.runAndReadAll(sql);

  return reader.getRowObjects();
}

export async function getDatasetInfo() {
  const totalRows = await executeQuery(
    "SELECT COUNT(*) AS total_rows FROM titanic"
  );

  const columns = await executeQuery("DESCRIBE titanic");

  const preview = await executeQuery(
    "SELECT * FROM titanic LIMIT 5"
  );

  return {
    totalRows: Number(totalRows[0].total_rows),
    totalColumns: columns.length,
    columns,
    preview
  };
}
