import { GoogleGenAI } from "@google/genai";
import pg from "pg";

// lesedi: shared helpers for embeddings and vector search
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function embed(
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"
) {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: texts,
    config: { taskType, outputDimensionality: 768 },
  });
  // pgvector accepts a vector written as "[0.1,0.2,...]"
  return res.embeddings!.map((e) => JSON.stringify(e.values));
}

export async function search(query: string, limit = 5) {
  const [vector] = await embed([query], "RETRIEVAL_QUERY");
  const { rows } = await db.query(
    "select source, content from chunks order by embedding <=> $1::vector limit $2",
    [vector, limit]
  );
  return rows as { source: string; content: string }[];
}