# Ask My Code

![Ask My Code chat page](docs/screenshot.png)

Ask questions about your own projects and get answers with source files.

## Features
- Semantic search over code using embeddings and pgvector
- Answers generated from retrieved code (RAG)
- MCP server with a `search_code` tool
- React chat page

## Stack
TypeScript, Node, Gemini API, Neon Postgres, MCP SDK, React, Vite, Tailwind CSS

## Setup
1. Run `npm install` in the root and in `web`
2. Create `.env` with `GEMINI_API_KEY` and `DATABASE_URL`
3. Run this SQL in Neon:

```sql
create extension if not exists vector;
create table chunks (
  id serial primary key,
  source text not null,
  content text not null,
  embedding vector(768) not null
);
```
## Screen shot

![alt text](<Screenshot (1110).png>)


## Usage
```bash
# index a project
npx tsx --env-file=.env src/ingest.ts "path/to/project"

# start the API
npx tsx --env-file=.env src/api.ts

# in a second terminal, start the web page
cd web
npm run dev
```