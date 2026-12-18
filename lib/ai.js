// One function for all AI calls. Set AI_PROVIDER to "gemini" or "anthropic".
// messages: [{ role: "user" | "assistant", text }]; files go on the last message.
export async function askAI({ system, messages, files = [], maxTokens = 1200 }) {
  return process.env.AI_PROVIDER === "gemini"
    ? gemini({ system, messages, files, maxTokens })
    : claude({ system, messages, files, maxTokens });
}

const isMedia = (f) => f.type.startsWith("image/") || f.type === "application/pdf";
const fileText = (f) => `File "${f.name}":\n${Buffer.from(f.data, "base64").toString("utf8").slice(0, 20000)}`;

async function gemini({ system, messages, files, maxTokens }) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) throw new Error("Set GEMINI_API_KEY and GEMINI_MODEL in .env.local");

  const last = messages.length - 1;
  const contents = messages.map((m, i) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      { text: m.text },
      ...(i === last
        ? files.map((f) => (isMedia(f) ? { inlineData: { mimeType: f.type, data: f.data } } : { text: fileText(f) }))
        : []),
    ],
  }));

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      ...(system && { systemInstruction: { parts: [{ text: system }] } }),
      contents,
      generationConfig: { maxOutputTokens: maxTokens },
    }),
  });
  if (!res.ok) throw new Error(`Gemini said ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const d = await res.json();
  return d.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
}

async function claude({ system, messages, files, maxTokens }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("Missing ANTHROPIC_API_KEY");

  const last = messages.length - 1;
  const msgs = messages.map((m, i) => ({
    role: m.role,
    content:
      i === last && files.length
        ? [
            ...files.map((f) =>
              f.type.startsWith("image/")
                ? { type: "image", source: { type: "base64", media_type: f.type, data: f.data } }
                : f.type === "application/pdf"
                ? { type: "document", source: { type: "base64", media_type: f.type, data: f.data } }
                : { type: "text", text: fileText(f) }
            ),
            { type: "text", text: m.text },
          ]
        : m.text,
  }));

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: maxTokens, ...(system && { system }), messages: msgs }),
  });
  if (!res.ok) throw new Error(`Anthropic said ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const d = await res.json();
  return d.content.map((c) => c.text || "").join("");
}