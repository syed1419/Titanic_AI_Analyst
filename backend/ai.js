
import "dotenv/config";
import OpenAI from "openai";

const headers = {
  "X-Title": "Titanic AI Data Analyst"
};

if (process.env.APP_URL) {
  headers["HTTP-Referer"] = process.env.APP_URL;
}

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: headers
});

const MODEL = "openrouter/free";

export async function generateSQL(question, schema) {
  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `
You are a Titanic dataset SQL analyst.

Generate only one valid DuckDB SELECT query.

The database contains only one table:
titanic

Table schema:
${JSON.stringify(schema)}

Rules:
- Use only the titanic table.
- Generate only SELECT queries.
- Never generate INSERT, UPDATE, DELETE, DROP or other modification queries.
- Do not use markdown code fences.
- Return only SQL.
- Use actual column names from the schema.
`
      },
      {
        role: "user",
        content: question
      }
    ],
    temperature: 0
  });

  return response.choices[0].message.content.trim()
    .replace(/^```sql/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();
}

export async function explainResults(question, sql, results) {
  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `
You are a helpful Titanic dataset analyst.
Explain SQL results in simple English.
Use only the provided query results.
Never invent statistics or facts.
If the result is empty, clearly say no matching records were found.
`
      },
      {
        role: "user",
        content: `
Question: ${question}

SQL Query:
${sql}

Query Results: ${JSON.stringify(results, (key, value) =>
  typeof value === "bigint" ? value.toString() : value
)}

Explain these results.
`
      }
    ],
    temperature: 0.3
  });

  return response.choices[0].message.content;
}
