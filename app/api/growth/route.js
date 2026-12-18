import { askAI } from "@/lib/ai";

// Stores finished timelines in memory so each plant is generated once.
// It resets when the server restarts; use a database later to keep them.
const cache = new Map();

const PROMPT = (name, botanical) => `Create a growing-process guide for "${name}"${botanical ? ` (${botanical})` : ""}.
Return ONLY JSON, no markdown: {"stages":[{"stage":"short title","days":"timing e.g. Day 7-14","caption":"one sentence of what to do","svg":"<svg ...>"}]}
Make 6 stages in order: seed or planting, germination, seedling, growth, flowering or fruiting, harvest. Adapt them if the plant is propagated by cuttings or suckers.
Each svg must: use viewBox="0 0 200 140" and xmlns="http://www.w3.org/2000/svg"; be a simple flat illustration of the plant at that stage on brown soil with a light sky background; use only shapes (no text, no images, no scripts); use greens, browns, and a warm accent for flowers or fruit. Keep each svg under 1500 characters.`;

function cleanSvg(svg) {
  if (typeof svg !== "string" || !svg.trim().startsWith("<svg")) return null;
  let s = svg.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+="[^"]*"/gi, "");
  if (!s.includes("xmlns")) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return s;
}

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const name = p.get("name");
  const botanical = p.get("botanical") || "";
  if (!name) return Response.json({ error: "Missing plant name" }, { status: 400 });

  const key = (botanical || name).toLowerCase();
  if (cache.has(key)) return Response.json({ stages: cache.get(key) });

  try {
    const raw = await askAI({
      messages: [{ role: "user", text: PROMPT(name, botanical) }],
      maxTokens: 8000,
    });

    // Take everything between the first { and the last } in case there is extra text
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
    const stages = JSON.parse(json)
      .stages.map((s) => ({ stage: s.stage, days: s.days, caption: s.caption, svg: cleanSvg(s.svg) }))
      .filter((s) => s.svg);

    if (!stages.length) throw new Error("The AI returned no usable drawings");
    cache.set(key, stages);
    return Response.json({ stages });
  } catch (e) {
    console.error("GROWTH:", e);
    return Response.json({ error: e.message }, { status: 502 });
  }
}