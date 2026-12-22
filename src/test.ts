import { db, embed } from "./rag.js";

const [vector] = await embed(["hello world"], "RETRIEVAL_QUERY");
console.log("Gemini OK, dimensions:", JSON.parse(vector).length);

const { rows } = await db.query("select count(*) from chunks");
console.log("Neon OK, rows:", rows[0].count);

await db.end();