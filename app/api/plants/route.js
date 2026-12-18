import { PLANTS } from "@/lib/plants";
import { perenualSearch, perenualDetail } from "@/lib/perenual";
import { trefleSearch, trefleDetail } from "@/lib/trefle";
import { gbifSearch, gbifDetail } from "@/lib/gbif";

const hasKeys = () => process.env.PERENUAL_API_KEY || process.env.TREFLE_TOKEN;

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const q = (p.get("q") || "").trim();
  const id = p.get("id");

  try {
    // ---- one plant ----
    if (id) {
      const [source, ref] = id.includes(":") ? [id.split(":")[0], id.slice(id.indexOf(":") + 1)] : ["local", id];
      if (source === "perenual") return Response.json(await perenualDetail(ref));
      if (source === "trefle") return Response.json(await trefleDetail(ref));
      if (source === "gbif") return Response.json(await gbifDetail(ref));
      const local = PLANTS.find((x) => x.name === ref);
      return local ? Response.json({ ...local, source: "local" }) : Response.json({ error: "Not found" }, { status: 404 });
    }

    // ---- search ----
    if (!hasKeys()) {
      const s = q.toLowerCase();
      const results = PLANTS.filter((x) => !s || x.name.toLowerCase().includes(s) || x.botanical.toLowerCase().includes(s))
        .map((x) => ({ id: x.name, name: x.name, botanical: x.botanical }));
      return Response.json({ results });
    }

    const [a, b] = await Promise.all([perenualSearch(q), trefleSearch(q)]);
    // Merge, keeping the first copy of each botanical name (Perenual wins)
    const seen = new Set();
    let results = [...a, ...b].filter((x) => {
      const k = (x.botanical || x.name).toLowerCase();
      return !seen.has(k) && seen.add(k);
    });
    if (!results.length && q) results = await gbifSearch(q);
    return Response.json({ results });
  } catch (e) {
    console.error("PLANTS:", e);
    return Response.json({ error: e.message }, { status: 502 });
  }
}