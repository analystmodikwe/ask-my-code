import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { search } from "./rag.js";

// lesedi: the server's name and version, shown to any app that connects
const server = new McpServer({ name: "ask-my-code", version: "1.0.0" });

// lesedi: register a "tool" that an AI app can choose to call
server.registerTool(
  "search_code", // tool name
  {
    // the AI reads this to decide when to use the tool
    description: "Search my indexed projects for relevant code and docs",
    // the input the tool expects, validated with zod
    inputSchema: { query: z.string().describe("What to look for") },
  },
  async ({ query }) => {
    // find the chunks closest in meaning to the question
    const rows = await search(query);

    // label each chunk with its file so answers can cite it
    const text = rows
      .map((r) => `FILE: ${r.source}\n${r.content}`)
      .join("\n---\n");

    // MCP tools return a list of content blocks
    return { content: [{ type: "text", text: text || "No matches." }] };
  }
);

// lesedi: talk to the client over stdin/stdout.
// Don't use console.log in this file, because it would corrupt the messages.
await server.connect(new StdioServerTransport());