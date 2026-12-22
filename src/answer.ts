import { GoogleGenAI } from "@google/genai";
import { search } from "./rag.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function answer(question: string) {
  // 1. retrieve the closest chunks
  const rows = await search(question);

  // 2. label each chunk with its file
  const context = rows.map((r) => `FILE: ${r.source}\n${r.content}`).join("\n---\n");

  // 3. generate an answer from that context only
  const res = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `CODE:\n${context}\n\nQUESTION: ${question}`,
    config: {
      systemInstruction:
        "Answer using only the code provided. Name the files you used. " +
        "If the answer isn't in the code, say you don't know.",
    },
  });

  // remove duplicate file names from the source list
  const sources = [...new Set(rows.map((r) => r.source))];
  return { text: res.text ?? "", sources };
}