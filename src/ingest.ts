import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { db, embed } from "./rag.js";

const root = process.argv[2];
if (!root) throw new Error("Give me a folder to index");

const skip = /(^|[\\/])(node_modules|dist|build|\.git)([\\/]|$)/;
const files = (await readdir(root, { recursive: true })).filter(
  (f) => /\.(ts|tsx|js|jsx|md)$/.test(f) && !skip.test(f)
);

// lesedi: if the free tier says "slow down" (429), wait a minute and retry
async function embedWithRetry(batch: string[]) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await embed(batch, "RETRIEVAL_DOCUMENT");
    } catch (error: any) {
      if (error?.status !== 429 || attempt === 3) throw error;
      console.log("Rate limited, waiting 60s...");
      await new Promise((resolve) => setTimeout(resolve, 60_000));
    }
  }
}

for (const file of files) {
  const text = await readFile(path.join(root, file), "utf8");

  // 1500 characters per chunk, overlapping by 200
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += 1300) {
    chunks.push(text.slice(i, i + 1500));
  }

  // remove old rows so re-running doesn't create duplicates
  await db.query("delete from chunks where source = $1", [file]);

  for (let i = 0; i < chunks.length; i += 20) {
    const batch = chunks.slice(i, i + 20);
    const vectors = await embedWithRetry(batch);
    for (let j = 0; j < batch.length; j++) {
      await db.query(
        "insert into chunks (source, content, embedding) values ($1, $2, $3::vector)",
        [file, batch[j], vectors[j]]
      );
    }
  }
  console.log(`Indexed ${file} (${chunks.length} chunks)`);
}

await db.end();