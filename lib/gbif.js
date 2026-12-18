const G = "https://api.gbif.org/v1";

// highertaxonKey=6 limits results to the plant kingdom
export async function gbifSearch(q) {
  if (!q) return [];
  const r = await fetch(`${G}/species/search?q=${encodeURIComponent(q)}&highertaxonKey=6&rank=SPECIES&status=ACCEPTED&limit=20`);
  if (!r.ok) return [];
  const d = await r.json();
  const seen = new Set();
  return (d.results || [])
    .filter((x) => x.canonicalName && !seen.has(x.canonicalName) && seen.add(x.canonicalName))
    .map((x) => ({
      id: "gbif:" + x.key,
      name: (x.vernacularNames || []).find((v) => v.language === "eng")?.vernacularName || x.canonicalName,
      botanical: x.canonicalName,
    }));
}

export async function gbifDetail(key) {
  const r = await fetch(`${G}/species/${key}`);
  if (!r.ok) throw new Error("Plant not found");
  const d = await r.json();
  return { source: "gbif", name: d.vernacularName || d.canonicalName, botanical: d.canonicalName, type: d.family || "", tips: [] };
}