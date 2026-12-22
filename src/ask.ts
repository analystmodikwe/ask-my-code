import { GoogleGenAI } from "@google/genai";
import { db, search } from "./rag.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// lesedi: the question is whatever you type after the file name
const question = process.argv[2];
if (!question) throw new Error("Ask me a question in quotes");

// 1. Retrieve: find the chunks closest in meaning to the question
const rows = await search(question);

// 2. Augment: put those chunks into the prompt, labelled by file
const context = rows.map((r) => `FILE: ${r.source}\n${r.content}`).join("\n---\n");

// 3. Generate: let the model answer from that context only
const res = await ai.models.generateContent({
  model: "gemini-3.5-flash-lite", // a free-tier model
  contents: `CODE:\n${context}\n\nQUESTION: ${question}`,
  config: {
    // rules that stop the model from making things up
    systemInstruction:
      "Answer using only the code provided. Name the files you used. " +
      "If the answer isn't in the code, say you don't know.",
  },
});

console.log(res.text);

// list what was retrieved, so you can check the answer
console.log("\nSources:", [...new Set(rows.map((r) => r.source))].join(", "));

await db.end();