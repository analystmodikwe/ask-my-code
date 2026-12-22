import { useState, type FormEvent } from "react";

// the shape of the API's reply
type Answer = { text: string; sources: string[] };

export default function App() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop the page from reloading
    if (!question.trim()) return;

    // reset the screen before asking
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error("Request failed");
      setResult(await res.json());
    } catch {
      setError("Something went wrong. Check the API terminal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Ask My Code</h1>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="How do I create embeddings?"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
        />
        <button
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {result && (
        <section className="mt-6">
          {/* keep the line breaks from the model's answer */}
          <p className="whitespace-pre-wrap">{result.text}</p>

          <h2 className="mt-4 font-semibold">Sources</h2>
          <ul className="list-disc pl-5 text-sm text-gray-600">
            {result.sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}