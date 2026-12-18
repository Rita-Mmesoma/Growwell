import { askAI } from "@/lib/ai";

// Remembers each plant's facts so the AI is only asked once per plant.
// It resets when the server restarts.
const cache = new Map();

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const name = p.get("name");
  const botanical = p.get("botanical") || "";
  const key = (botanical || name || "").toLowerCase();
  if (!key) return Response.json({ error: "Missing plant" }, { status: 400 });
  if (cache.has(key)) return Response.json(cache.get(key));

  try {
    const raw = await askAI({
      messages: [
        {
          role: "user",
          text: `Growing facts for "${name}" (${botanical}). Return ONLY JSON: {"sun":"...","water":"...","soil":"...","temp":"range in °C","time":"time to harvest or maturity","tips":["4 short practical tips"]}. Each value under 100 characters. Use null for anything you are not sure about.`,
        },
      ],
      maxTokens: 800,
    });

    const facts = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    cache.set(key, facts);
    return Response.json(facts);
  } catch (e) {
    console.error("FACTS:", e);
    return Response.json({ error: e.message }, { status: 502 });
  }
}