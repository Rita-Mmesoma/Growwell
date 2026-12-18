// Server-side route: keeps your API key private.
const SYSTEM = `You are Growwell, an expert agronomist and gardener helping farmers.
Reply ONLY with JSON (no markdown fences): {"short":"2-5 sentence direct answer","full":"complete explanation with causes, step-by-step actions, amounts and timing"}.
If an image or file is attached, analyse it (plant disease, pests, nutrient deficiency, soil, plant identification) and say how confident you are.
Name the botanical name when identifying a plant. Warn about toxic plants or chemical safety.`;

import { askAI } from "@/lib/ai";

export async function POST(req) {
  const { messages, attachments = [] } = await req.json();
  const history = messages.map((m) => ({
    role: m.role,
    text: m.role === "assistant" ? JSON.stringify({ short: m.short, full: m.full }) : m.text,
  }));
  try {
    const raw = await askAI({ system: SYSTEM, messages: history, files: attachments, maxTokens: 1200 });
    try {
      return Response.json(JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)));
    } catch {
      return Response.json({ short: raw.slice(0, 200), full: raw });
    }
  } catch (e) {
    console.error("CHAT:", e);
    return Response.json({ error: e.message }, { status: 502 });
  }
}
// export async function POST(req) {
//   const { messages, attachments = [] } = await req.json();
//   const key = process.env.ANTHROPIC_API_KEY;
//   if (!key) return Response.json({ error: "Missing ANTHROPIC_API_KEY" }, { status: 500 });

//   const history = messages.map((m) => ({
//     role: m.role,
//     content: m.role === "assistant" ? JSON.stringify({ short: m.short, full: m.full }) : m.text,
//   }));

//   // Attach files to the latest user message
//   const blocks = attachments.map((a) => {
//     if (a.type.startsWith("image/"))
//       return { type: "image", source: { type: "base64", media_type: a.type, data: a.data } };
//     if (a.type === "application/pdf")
//       return { type: "document", source: { type: "base64", media_type: a.type, data: a.data } };
//     return { type: "text", text: `File "${a.name}":\n${Buffer.from(a.data, "base64").toString("utf8").slice(0, 20000)}` };
//   });
//   const last = history[history.length - 1];
//   last.content = [...blocks, { type: "text", text: last.content }];

//   const res = await fetch("https://api.anthropic.com/v1/messages", {
//     method: "POST",
//     headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
//     body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 1200, system: SYSTEM, messages: history }),
//   });
//   if (!res.ok) return Response.json({ error: "AI request failed" }, { status: 502 });
//   const data = await res.json();
//   const raw = data.content.map((c) => c.text || "").join("");
//   try {
//     return Response.json(JSON.parse(raw.replace(/```json|```/g, "").trim()));
//   } catch {
//     return Response.json({ short: raw.slice(0, 200), full: raw });
//   }
// }
