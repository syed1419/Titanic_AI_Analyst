
import { parse } from "pgsql-ast-parser";

export function validateSQL(sql) {
  try {
    const statements = parse(sql);

    if (statements.length !== 1) {
      throw new Error("Only one SQL statement is allowed.");
    }

    const query = statements[0];

    if (query.type !== "select") {
      throw new Error("Only SELECT queries are allowed.");
    }

    const blocked = /\b(insert|update|delete|drop|alter|create|truncate|attach|detach|copy|export|import|install|load|pragma|call|execute|set|transaction)\b/i;

    if (blocked.test(sql)) {
      throw new Error("Restricted SQL operation detected.");
    }

    const tables = [];

    function inspect(node) {
      if (!node || typeof node !== "object") return;

      if (node.type === "table") {
        tables.push(node.name);
      }

      for (const value of Object.values(node)) {
        if (Array.isArray(value)) {
          value.forEach(inspect);
        } else if (value && typeof value === "object") {
          inspect(value);
        }
      }
    }

    inspect(query);

    if (
  tables.some(table => {
    const tableName =
      typeof table === "string"
        ? table
        : table?.name;

    return typeof tableName !== "string" ||
      tableName.toLowerCase() !== "titanic";
  })
) {
  throw new Error("Only the titanic table is allowed.");
}

    if (tables.length === 0) {
      throw new Error("Query must reference the titanic table.");
    }

    return { valid: true };

  } catch (error) {
    return {
      valid: false,
      message: error.message
    };
  }
}
