// providers.js
import fetch from "node-fetch";
import "dotenv/config";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "phi3:mini";

export async function callOllama(prompt, opts = {}) {
  const { max_tokens = 200 } = opts;

  const body = {
    model: OLLAMA_MODEL,
    prompt,
    stream: false,
    options: {
      num_predict: max_tokens,
    },
  };

  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const j = await res.json().catch(async () => ({
    errorText: await res.text(),
  }));

  if (!res.ok) {
    const errMsg = typeof j === "object" ? JSON.stringify(j) : String(j);
    throw new Error(`Ollama error ${res.status} - ${errMsg}`);
  }

  let outputText = null;

  if (typeof j === "string") outputText = j;
  if (!outputText && j.response) outputText = j.response;
  if (!outputText && j.output) outputText = j.output;
  if (!outputText && j.completion) outputText = j.completion;
  if (!outputText && j.results && Array.isArray(j.results)) {
    const out = j.results
      .map((r) => r.output || r.text || r.completion || r.generated_text)
      .filter(Boolean);
    outputText = out.join("\n\n");
  }
  if (!outputText && Array.isArray(j)) {
    outputText = j
      .map(
        (x) =>
          x.generated_text || x.text || x.response || x.output
      )
      .filter(Boolean)
      .join("\n");
  }

  if (!outputText) {
    outputText = JSON.stringify(j);
  }

  return { outputText, raw: j };
}
