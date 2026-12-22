import { createServer } from "node:http";
import { answer } from "./answer.js";
import { db } from "./rag.js";

// lesedi: Neon sleeps when idle; log dropped connections instead of crashing
db.on("error", (error) => console.error("Database:", error.message));

createServer(async (req, res) => {
  // only one route: POST /api/ask
  if (req.method !== "POST" || req.url !== "/api/ask") {
    res.writeHead(404).end();
    return;
  }

  try {
    // read the request body piece by piece
    let body = "";
    for await (const chunk of req) body += chunk;

    const { question } = JSON.parse(body);
    if (typeof question !== "string" || !question.trim()) {
      res.writeHead(400).end();
      return;
    }

    const result = await answer(question);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(result));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
}).listen(3001, "127.0.0.1", () => {
  // 127.0.0.1 means only your own computer can reach it
  console.log("API on http://localhost:3001");
});