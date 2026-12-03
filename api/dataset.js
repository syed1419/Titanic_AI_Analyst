
import {
  initializeDatabase,
  getDatasetInfo
} from "../backend/database.js";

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
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    await ensureDatabase();

    const info = await getDatasetInfo();

    return res.status(200).json({
      success: true,
      data: convertBigInt(info)
    });
  } catch (error) {
    console.error("Dataset API error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}
